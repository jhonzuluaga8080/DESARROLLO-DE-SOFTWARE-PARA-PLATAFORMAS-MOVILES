# Reto 09 – Buscador de GIFs con la API de GIPHY (Ionic + React + fetch)

## 1. Conseguir la API key
1. Crea una cuenta en https://developers.giphy.com/
2. **Create an App** → elige **API** (no SDK) → ponle nombre y descripción.
3. Copia la **API Key** que te muestra.

## 2. Poner la key en el .env
Copia `.env.example` como `.env` y pega tu clave:
```
VITE_GIPHY_KEY=tu_clave
```
Reinicia `npm run dev` cada vez que cambies el `.env`.
(El `.env` está en `.gitignore`: no lo subas a GitHub.)

## 3. Correr
```
npm install
npm run dev
```
Abre http://localhost:5173 y escribe en el buscador.

## Estructura
```
src/
  services/http.js        cliente fetch reutilizable (URL base, params, headers, HttpError)
  services/giphy.js       searchGifs(): llama a /gifs/search con api_key, q, limit, offset, rating, lang
  hooks/useGifSearch.js   estado de la búsqueda + AbortController + "cargar más"
  pages/Home.jsx          buscador (IonSearchbar con debounce) y cuadrícula de GIFs
```

## Notas
- La key "beta" de GIPHY permite ~100 peticiones por hora: si ves el aviso de "demasiadas peticiones", espera.
- Para llevarla al celular: `npm install @capacitor/android && npm run build && npx cap add android && npx cap sync android && npx cap run android`
