self.addEventListener('push', function(event) {
    let data = { title: 'Ella Florece', body: 'Es hora de tu hábito!', icon: '/icon-512.png' };
    
    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data.body = event.data.text();
        }
    }
    
    const options = {
        body: data.body || 'Recordatorio de Ella Florece',
        icon: data.icon || '/icon-512.png',
        badge: '/icon-512.png',
        vibrate: [200, 100, 200],
        tag: data.tag || ('aurora-' + (data.title || 'habito')),
        data: {
            url: data.url || '/app#habitos-calendario'
        }
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title || 'Ella Florece', options)
    );
});

self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    const destino = new URL(event.notification.data?.url || '/app?ir=habitos', self.location.origin).href;
    const ir = new URL(destino).searchParams.get('ir') || '';
    event.waitUntil((async () => {
        const lista = await clients.matchAll({ type: 'window', includeUncontrolled: true });
        const abierta = lista.find(c => c.url.includes('/app'));
        if (abierta) {
            // la app ya está abierta: la traemos al frente y le decimos a qué parte ir
            try { await abierta.focus(); } catch (e) { }
            abierta.postMessage({ tipo: 'ir', ir });
            return;
        }
        return clients.openWindow(destino);
    })());
});
