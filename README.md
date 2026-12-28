# HomeNomicon

Web instalable (PWA) para apuntar entre dos personas las cosas de casa que no queremos tener que recordar: la compra, las compras grandes, los pedidos a domicilio, los productos que probamos, las ideas de regalo y los datos de la casa.

El proyecto está empezando: por ahora solo existe el esqueleto.

## Estado

- [x] Esqueleto: React + TypeScript + Vite, instalable, con formato, lint y tests.
- [x] Comprobaciones automáticas en cada PR.
- [ ] Publicación.
- [ ] Datos y usuarios con Supabase.
- [ ] Módulos: mejoras, compra, probados, pedidos, compras grandes, regalos, datos de casa.

## Cómo arrancarlo

Hace falta Node 22.12 o superior. Los pasos, los comandos y las variables de entorno están en [ONBOARDING.md](ONBOARDING.md).

```bash
npm install
npm run dev
```

## Documentación

- [ONBOARDING.md](ONBOARDING.md): cómo poner el proyecto en marcha.
- [docs/arquitectura.md](docs/arquitectura.md): cómo funciona hoy.
- [docs/decisiones.md](docs/decisiones.md): qué se decidió, cuándo y por qué.
- [CLAUDE.md](CLAUDE.md): las normas de trabajo, para personas y para agentes de IA.

## Código abierto, datos privados

El código es público para que cualquiera pueda aprender de él o montar su propia copia con su propia base de datos. En este repo no hay datos, fotos ni claves.

## Licencia

[MIT](LICENSE).
