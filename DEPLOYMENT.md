# Guía de Deployment a GitHub Pages

## Pasos

1. Crea el repositorio en GitHub (público, sin README/gitignore/license).
2. Si el repo NO se llama `royal`, edita `base` en `vite.config.js`.
3. Sube el código:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Royal Car v2"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/royal.git
   git push -u origin main
   ```
4. Deploy:
   ```bash
   npm run deploy
   ```
   Esto construye la app (`npm run build`) y sube `dist/` a la rama `gh-pages`.
5. En GitHub → Settings → Pages: Branch `gh-pages`, Folder `/ (root)`.
6. Tu app estará en `https://TU-USUARIO.github.io/royal/`.

## Actualizar

```bash
git add .
git commit -m "Descripción de los cambios"
git push
npm run deploy
```

## Notas importantes

- La app usa Firebase (Auth + Firestore) si configuras `.env`; si no,
  cae a `localStorage` (ver README.md).
- Recuerda copiar `firestore.rules` en Firebase Console para que cada
  usuario solo acceda a sus propios datos.
- `.env` nunca se sube a git (está en `.gitignore`) — en producción
  (GitHub Pages) las variables `VITE_*` quedan igualmente visibles en el
  bundle final, porque es un sitio estático sin backend. Esto es normal:
  la clave de API de Firebase del lado cliente no es secreta por diseño,
  la protección real vive en las Reglas de Firestore.

## Problemas comunes

- **Error 404**: revisa que `base` en `vite.config.js` coincida con el
  nombre del repo, y espera unos minutos.
- **Carga sin estilos**: `base` debe terminar en `/` (ej. `'/royal/'`).
