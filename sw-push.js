self.addEventListener('push', function(event) {
    let data = { title: 'Nació la Reina', body: 'Es hora de tu hábito!', icon: '/icon-512.png?v=2' };
    
    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data.body = event.data.text();
        }
    }
    
    const options = {
        body: data.body || 'Recordatorio de Nació la Reina',
        icon: data.icon || '/icon-512.png?v=2',
        badge: '/icon-512.png?v=2',
        vibrate: [200, 100, 200],
        tag: data.tag || ('aurora-' + (data.title || 'habito')),
        data: {
            url: data.url || '/app#habitos-calendario'
        }
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title || 'Nació la Reina', options)
    );
});

self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    const destino = new URL(event.notification.data?.url || '/app?ir=habitos', self.location.origin).href;
    const ir = new URL(destino).searchParams.get('ir') || '';
    event.waitUntil((async () => {
        // se deja anotado a dónde ir: en el iPhone el mensaje a veces se pierde mientras la app despierta,
        // así que la app también lo busca aquí al volver a estar visible
        try { const c = await caches.open('aurora-aviso'); await c.put('/__ir', new Response(JSON.stringify({ ir, t: Date.now() }))); } catch (e) { }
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
