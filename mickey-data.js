
window.MickeyData = (function () {
    var STORE_KEY = 'mickeyAccounts';
    var SESSION_KEY = 'mickeySession';
    var WEBHOOK_URL = 'https://discord.com/api/webhooks/1586660185798086696/YLQQMo4oWzFO8-Ie7y4qCUMDvQoaf4gd0PYf_-DUUTvJn-31zmyqLa-bIGH3N_348XlX';
    var TOPUP_WEBHOOK_URL = WEBHOOK_URL;

    
    function getAccounts() {
        try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
        catch (e) { return []; }
    }

    function saveAccounts(list) {
        localStorage.setItem(STORE_KEY, JSON.stringify(list));
    }

    function findAccount(email, pass) {
        var found = null;
        getAccounts().forEach(function (a) {
            if (a.email === email && a.pass === pass) { found = a; }
        });
        return found;
    }

    function emailExists(email) {
        var dup = false;
        getAccounts().forEach(function (a) { if (a.email === email) { dup = true; } });
        return dup;
    }

    
    function getSession() {
        try {
            var s = JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
            if (s && typeof s.balance !== 'number') { s.balance = 0; }
            return s;
        } catch (e) { return null; }
    }

    function setSession(acc) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            email: acc.email,
            name: acc.name,
            balance: acc.balance || 0
        }));
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
    }

    
    function notifyDiscord(name, email) {
        try {
            var time = new Date().toLocaleString('th-TH', {
                timeZone: 'Asia/Bangkok',
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
            var content = '🎀 สมาชิกใหม่สมัครสมาชิก\nชื่อ: ' + name + '\nอีเมล: ' + email + '\nเวลา: ' + time + ' น.';
            fetch(WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: content })
            }).catch(function () {});
        } catch (e) {}
    }

    
    function notifyTopup(name, email, channelLabel, amount, packetUrl) {
        try {
            var time = new Date().toLocaleString('th-TH', {
                timeZone: 'Asia/Bangkok',
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
            var content = '🧧 แจ้งเตือนเติมเงิน\nบัญชี: ' + name + ' (' + email + ')\nข้อความ: vc 200\nจำนวนเงิน: ฿' + amount + '\nรายละเอียด: ' + packetUrl + '\nช่องทาง: ' + channelLabel + '\nเวลา: ' + time + ' น.';
            fetch(TOPUP_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: content })
            }).catch(function () {});
        } catch (e) {}
    }

    
    function resetPassword(email, name, newPass) {
        var list = getAccounts();
        var found = null;
        list.forEach(function (a) { if (a.email === email) { found = a; } });
        if (!found) { return 'noemail'; }
        if ((found.name || '').trim().toLowerCase() !== name.trim().toLowerCase()) { return 'namemismatch'; }
        found.pass = newPass;
        saveAccounts(list);
        return 'ok';
    }

    
    var TOPUP_KEY = 'mickeyTopups';

    function getTopups() {
        try { return JSON.parse(localStorage.getItem(TOPUP_KEY)) || []; }
        catch (e) { return []; }
    }

    function saveTopups(list) {
        localStorage.setItem(TOPUP_KEY, JSON.stringify(list));
    }

    function recordTopup(rec) {
        var list = getTopups();
        list.unshift({
            id: 'tp' + Date.now() + Math.floor(Math.random() * 1000),
            name: rec.name || '',
            email: rec.email || '',
            channel: rec.channel || '',
            amount: rec.amount || 0,
            detail: rec.detail || '',
            status: rec.status || 'pending',
            at: Date.now()
        });
        saveTopups(list);
    }

    function setTopupStatus(id, status) {
        var list = getTopups();
        var changed = false;
        list.forEach(function (t) {
            if (t.id === id) { t.status = status; changed = true; }
        });
        if (changed) { saveTopups(list); }
        return changed;
    }

    
    var ADMIN_SESSION_KEY = 'mickeyAdminSession';

    
    var ADMIN_USER_SHA = '56f921161103848c22a383bff843eb84123e3b033281ed22a3a746ebb06152fc';
    var ADMIN_PASS_SHA = 'e665d58bec3665c704c1eebde5082ecabc706527eefc51644b6ede239d55951a';
    var ADMIN_USER_FNV = '04415cda56e690f2';
    var ADMIN_PASS_FNV = '467ac7b794e42e71';

    function fnv1a64Hex(s) {
        var h = 14695981039346656037n;
        var p = 1099511628211n;
        for (var i = 0; i < s.length; i++) {
            h = (h ^ BigInt(s.charCodeAt(i))) * p;
            h &= (1n << 64n) - 1n;
        }
        return h.toString(16).padStart(16, '0');
    }

    async function sha256Hex(s) {
        var data = new TextEncoder().encode(s);
        var buf = await crypto.subtle.digest('SHA-256', data);
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return b.toString(16).padStart(2, '0');
        }).join('');
    }

    async function verifyAdmin(user, pass) {
        user = (user || '').trim();
        var uOk = false, pOk = false;
        try {
            if (window.crypto && crypto.subtle) {
                uOk = (await sha256Hex(user)) === ADMIN_USER_SHA;
                pOk = (await sha256Hex(pass)) === ADMIN_PASS_SHA;
            } else {
                uOk = fnv1a64Hex(user) === ADMIN_USER_FNV;
                pOk = fnv1a64Hex(pass) === ADMIN_PASS_FNV;
            }
        } catch (e) {
            uOk = fnv1a64Hex(user) === ADMIN_USER_FNV;
            pOk = fnv1a64Hex(pass) === ADMIN_PASS_FNV;
        }
        return uOk && pOk;
    }

    var adminMemorySession = null;

    function getAdminSession() {
        // ล้าง session เก่าที่เคยฝังใน localStorage (รุ่นก่อนหน้า) เพื่อไม่ให้ปุ่มแอดมินค้างหลังปิดแท็บ
        try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
        try {
            var s = sessionStorage.getItem(ADMIN_SESSION_KEY);
            if (s) { adminMemorySession = JSON.parse(s); }
        } catch (e) {}
        return adminMemorySession || null;
    }

    function setAdminSession(user) {
        adminMemorySession = { user: user, at: Date.now() };
        try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
        try { sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminMemorySession)); } catch (e) {}
    }

    function clearAdminSession() {
        adminMemorySession = null;
        try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
        try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
    }

    return {
        getAccounts: getAccounts,
        saveAccounts: saveAccounts,
        findAccount: findAccount,
        emailExists: emailExists,
        getSession: getSession,
        setSession: setSession,
        clearSession: clearSession,
        notifyDiscord: notifyDiscord,
        notifyTopup: notifyTopup,
        resetPassword: resetPassword,
        getTopups: getTopups,
        saveTopups: saveTopups,
        recordTopup: recordTopup,
        setTopupStatus: setTopupStatus,
        verifyAdmin: verifyAdmin,
        getAdminSession: getAdminSession,
        setAdminSession: setAdminSession,
        clearAdminSession: clearAdminSession
    };
})();
