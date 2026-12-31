# HomeNomicon

Web instalable (PWA) para apuntar entre dos personas las cosas de casa que no queremos tener que recordar: la compra, las compras grandes, los pedidos a domicilio, los productos que probamos, las ideas de regalo y los datos de la casa.

El proyecto está empezando: por ahora se puede entrar con un usuario y usar el primer apartado, la lista de mejoras para la propia app.

## Estado

- [x] Esqueleto: React + TypeScript + Vite, instalable, con formato, lint y tests.
- [x] Comprobaciones automáticas en cada PR.
- [x] Usuarios, hogar y permisos por fila con Supabase.
- [x] Publicación automática en Cloudflare, con una URL de prueba por PR.
- [x] Módulo de mejoras, con lectura sin conexión.
- [ ] Copia nocturna de la base de datos.
- [ ] Módulos: compra, probados, pedidos, compras grandes, regalos, datos de casa.
- [ ] Diseño.

## Cómo arrancarlo

Hacen falta Node 22.22 o superior y Docker. Los pasos, los comandos y las variables de entorno están en [ONBOARDING.md](ONBOARDING.md).

## Documentación

- [ONBOARDING.md](ONBOARDING.md): cómo poner el proyecto en marcha.
- [docs/arquitectura.md](docs/arquitectura.md): cómo funciona hoy.
- [docs/decisiones.md](docs/decisiones.md): qué se decidió, cuándo y por qué.
- [src/core/core.docs.md](src/core/core.docs.md): el núcleo, lo común a todos los módulos.
- `src/modules/<modulo>/<modulo>.docs.md`: la ficha de cada módulo, junto a su código.
- [supabase/README.md](supabase/README.md): la base de datos y sus reglas.
- [CLAUDE.md](CLAUDE.md): las normas de trabajo, para personas y para agentes de IA.

## Código abierto, datos privados

El código es público para que cualquiera pueda aprender de él o montar su propia copia con su propia base de datos. En este repo no hay datos, fotos ni claves.

## Licencia

[MIT](LICENSE).
