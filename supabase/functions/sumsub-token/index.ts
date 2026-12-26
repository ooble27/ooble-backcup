// Service retiré : la vérification d'identité est interne (Oli pré-vérifie, l'équipe décide).
// Cette adresse reste publiée seulement pour répondre « retiré » : elle ne lit ni n'écrit rien.
Deno.serve(() => new Response(JSON.stringify({ error: "Service retiré." }), { status: 410, headers: { "Content-Type": "application/json" } }));
