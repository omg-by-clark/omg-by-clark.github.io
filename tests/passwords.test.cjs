const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {database}=require('./database.cjs');
const sha=value=>createHash('sha256').update(value,'utf8').digest('hex');
const format=/^[0-9a-f]{32}:[0-9a-f]{64}$/;

test('salted password lifecycle and server-side UTC deadline',async()=>{
    const db=await database();
    const query=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
    const clock=async(value)=>{
        await db.exec('reset role');
        await db.exec(`create or replace function omg_private.password_clock() returns timestamptz language sql volatile set search_path='' as $$select '${value}'::timestamptz$$;`);
    };
    const anon=()=>db.exec('set role anon');
    const owner=()=>db.exec('reset role');
    const stored=async(name)=>{await owner();return (await query('select password from public.users where username=$1',[name])).password;};
    const legacy=async(name,password,admin=false)=>{
        await owner();await db.query('insert into public.users(username,password,is_admin) values($1,$2,$3)',[name,sha(password),admin]);
    };
    const login=async(name,password)=>{await anon();return (await query('select public.omg_password_login($1,$2) as result',[name,password])).result;};
    try {
        await clock('2027-01-31T23:59:59.999Z');
        const password='  中文🔐:密码 abc  ';
        await anon();
        await query('select public.omg_password_register($1,$2)',['新账号一',password]);
        await query('select public.omg_password_register($1,$2)',['新账号二',password]);
        const first=await stored('新账号一'),second=await stored('新账号二');
        assert.match(first,format);assert.match(second,format);assert.notEqual(first.split(':')[0],second.split(':')[0]);
        assert.equal(first.split(':')[1],sha(first.split(':')[0]+password));
        assert.ok((await login('新账号一',password)).session_token);
        assert.equal(await login('新账号一',password.trim()),null);

        await legacy('旧账号','old-password');
        assert.equal(await login('旧账号','wrong-password'),null);
        assert.equal(await stored('旧账号'),sha('old-password'));
        const migrated=await login('旧账号','old-password');assert.ok(migrated.session_token);
        const upgraded=await stored('旧账号');assert.match(upgraded,format);
        assert.equal(upgraded.split(':')[1],sha(upgraded.split(':')[0]+'old-password'));
        assert.ok((await login('旧账号','old-password')).session_token);
        assert.equal(await stored('旧账号'),upgraded);
        // Previously accepted short passwords can migrate; new passwords still require six characters.
        await legacy('旧短密码','abc');assert.ok((await login('旧短密码','abc')).session_token);

        await legacy('过期账号','old-password');await legacy('过期管理员','old-password',true);
        await clock('2027-02-01T00:00:00Z');
        const expired=await login('过期账号','old-password');assert.equal(expired.code,'PASSWORD_UPGRADE_REQUIRED');assert.equal(expired.session_token,undefined);
        assert.equal(await stored('过期账号'),sha('old-password'));
        await owner();assert.equal((await query("select count(*)::int as n from omg_private.member_sessions s join public.users u on u.id=s.user_id where u.username='过期账号'")).n,0);
        await anon();
        const adminExpired=(await query('select public.omg_password_admin_session($1,$2) as result',['过期管理员','old-password'])).result;
        assert.equal(adminExpired.code,'PASSWORD_UPGRADE_REQUIRED');
        assert.ok((await login('旧账号','old-password')).session_token);

        await clock('2027-01-31T23:59:59.999Z');await legacy('迁移管理员','admin-password',true);await anon();
        const admin=(await query('select public.omg_password_admin_session($1,$2) as result',['迁移管理员','admin-password'])).result;
        assert.ok(admin.session_token);assert.match(await stored('迁移管理员'),format);
        const member=await login('新账号一',password);
        await db.query("select set_config('request.headers',$1,false)",[JSON.stringify({'x-omg-session':member.session_token})]);
        assert.equal((await query('select public.omg_password_change($1,$2) as result',['wrong','new-password'])).result,false);
        assert.equal(await stored('新账号一'),first);await anon();
        assert.equal((await query('select public.omg_password_change($1,$2) as result',[password,'new-password'])).result,true);
        const changed=await stored('新账号一');assert.match(changed,format);assert.notEqual(changed.split(':')[0],first.split(':')[0]);
        await anon();await assert.rejects(()=>db.query('select public.omg_current_profile()'),/重新登录/);
        assert.equal(await login('新账号一',password),null);assert.ok((await login('新账号一','new-password')).session_token);
        await assert.rejects(()=>db.query('select public.omg_login_user($1,$2)',['旧账号',sha('old-password')]),/permission denied/);
        await assert.rejects(()=>db.query('select public.omg_register_user($1,$2)',['绕过',sha('old-password')]),/permission denied/);
        await assert.rejects(()=>db.query('select omg_private.password_clock()'),/permission denied/);
        await assert.rejects(()=>db.query('select password from public.users'),/permission denied/);
        await clock('2027-02-02T00:00:00Z');await anon();
        await query('select public.omg_password_register($1,$2)',['截止后新账号','new-password']);
        assert.ok((await login('截止后新账号','new-password')).session_token);
    } finally {await db.close();}
});
