(() => {
    const KEY = 'messenger_users_v1';
    const users = JSON.parse(localStorage.getItem(KEY) || '{}');
    const clean = {};
    for (const [k, v] of Object.entries(users)) {
        const norm = String(v.username || k).trim().toLowerCase();
        if (!clean[norm] || v.createdAt < clean[norm].createdAt) clean[norm] = v;
    }
    localStorage.setItem(KEY, JSON.stringify(clean));
    console.log('Аккаунтов осталось:', Object.keys(clean).length);
})();
