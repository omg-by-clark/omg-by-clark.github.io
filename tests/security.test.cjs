const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {database}=require('./database.cjs');

test('browser scripts and inline scripts parse',()=>{
    for(const file of ['db.js','admin.js','content.js','index.js','omg-vote.js','sign-in.html','info.html','post-now.html','store.html']) {
        const text=fs.readFileSync(file,'utf8');
        if(file.endsWith('.js')) new vm.Script(text,{filename:file});
        else for(const match of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) new vm.Script(match[1],{filename:file});
    }
});

test('browser login and registration submit the original password to the salted API',async()=>{
    const calls=[];const values=new Map();let response={data:{username:'测试',session_token:'session-token'},error:null};
    const storage={getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
    const client={rpc:async(name,args)=>{calls.push({name,args});return response;},storage:{}};
    const context=vm.createContext({
        window:{supabase:{createClient:()=>client}},localStorage:storage,sessionStorage:storage,
        crypto:require('node:crypto').webcrypto,TextEncoder,Headers,fetch:()=>{throw Error('Unexpected network request');}
    });
    vm.runInContext(fs.readFileSync('db.js','utf8'),context);
    const password='  中文🔐:password  ';
    await context.loginUserWithRpc('测试',password);
    assert.equal(calls[0].name,'omg_password_login');assert.equal(calls[0].args.p_password,password);
    assert.equal(storage.getItem('omg_member_session'),'session-token');
    await context.registerUserWithRpc('测试',password);
    assert.equal(calls[1].name,'omg_password_register');assert.equal(calls[1].args.p_password,password);
    response={data:{auth_error:'需重置密码',code:'PASSWORD_UPGRADE_REQUIRED'},error:null};
    const expired=await context.loginUserWithRpc('测试',password);
    assert.equal(expired.data,null);assert.equal(expired.error.code,'PASSWORD_UPGRADE_REQUIRED');
});

test('real PostgreSQL: business flows work while cross-account and anonymous writes fail',async()=>{
    const db=await database();
    try {
        const actorA='10000000-0000-4000-8000-000000000001',actorB='10000000-0000-4000-8000-000000000002';
        await db.query('insert into auth.users values($1),($2)',[actorA,actorB]);
        const password='test-password';
        let activeActor = ''; const sessions = {};
        const headers = async () => db.query("select set_config('request.headers',$1,false)", [JSON.stringify({'x-omg-session':sessions[activeActor]||'', 'x-omg-visitor':activeActor||'20000000-0000-4000-8000-000000000001'})]);
        const call=async(sql,args=[])=> {const row=(await db.query(sql,args)).rows[0]; if(sql.includes('omg_password_login')) {const data=Object.values(row)[0];if(data?.session_token){sessions[activeActor]=data.session_token;await headers();}}return row;};
        const role=async(name,id='')=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);activeActor=id;await headers();await db.exec(`set role ${name}`);};
        await role('anon');
        await call('select public.omg_password_register($1,$2)',['测试 A',password]);
        await call('select public.omg_password_register($1,$2)',['测试 B',password]);
        await assert.rejects(()=>db.query('select password from public.users'),/permission denied/);
        await role('anon',actorA);
        assert.equal((await call('select public.omg_password_login($1,$2) as result',['测试 A',password])).result.username,'测试 A');
        const first=(await call('select public.omg_daily_check_in($1) as result',['测试 B'])).result;
        assert.equal(first.already_checked,false);
        const second=(await call('select public.omg_daily_check_in($1) as result',['测试 A'])).result;
        assert.equal(second.already_checked,true);
        assert.equal(second.total_points,first.total_points);
        const post=(await call('select public.omg_create_post($1,$2,$3::jsonb) as result',['权限测试','正常发帖','["测试"]'])).result;
        assert.ok(post.id);
        await call('select public.omg_create_comment($1,$2,$3,$4)',[String(post.id),'测试 B','正常评论',null]);
        const avatar=btoa(encodeURIComponent('测试 A')).replace(/=/g,'')+'.webp';
        await db.query('insert into storage.objects(bucket_id,name) values($1,$2)',['avatars',avatar]);
        await db.query('insert into storage.objects(bucket_id,name) values($1,$2) on conflict(bucket_id,name) do update set name=excluded.name',['avatars',avatar]);
        await db.query('insert into storage.objects(bucket_id,name) values($1,$2)',['photos',post.id+'.webp']);
        await assert.rejects(()=>db.query('update public.users set points=999999'),/permission denied/);
        await assert.rejects(()=>db.query('update public.posts set content=$1',['篡改']),/permission denied/);
        await assert.rejects(()=>db.query('select public.omg_create_comment($1,$2,$3,$4)',[String(post.id),'测试 A','x'.repeat(2001),null]),/2000/);
        await call('select public.omg_vote($1,$2)',[post.id,'like']);
        await call('select public.omg_vote($1,$2)',[post.id,'dislike']);
        await role('anon',actorB);
        await call('select public.omg_password_login($1,$2)',['测试 B',password]);
        await assert.rejects(()=>db.query('select public.omg_delete_post($1)',[post.id]),/自己的帖子/);
        await assert.rejects(()=>db.query('insert into storage.objects(bucket_id,name) values($1,$2) on conflict(bucket_id,name) do update set name=excluded.name',['avatars',avatar]),/row-level security/);
        await assert.rejects(()=>db.query('insert into storage.objects(bucket_id,name) values($1,$2) on conflict(bucket_id,name) do update set name=excluded.name',['photos',post.id+'.webp']),/row-level security/);
        await role('anon');
        await assert.rejects(()=>db.query('delete from public.posts'),/permission denied/);
        await assert.rejects(()=>db.query('select public.omg_daily_check_in()'),/重新登录/);
        assert.equal((await db.query('select count(*)::integer as n from public.posts')).rows[0].n,1);
        await role('anon',actorA);
        assert.equal((await call('select public.omg_current_profile() as result')).result.username,'测试 A');
        await call('select public.omg_logout()');
        await assert.rejects(()=>db.query('select public.omg_current_profile()'),/重新登录/);
    } finally {await db.close();}
});
