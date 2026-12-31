import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { QueryClient } from '@tanstack/react-query'

const WEEK = 1000 * 60 * 60 * 24 * 7

// Lo leído vive aquí en memoria. gcTime tiene que durar al menos lo mismo que
// la copia guardada, o lo guardado se descartaría al recuperarlo.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { gcTime: WEEK },
    // Sin conexión no se escribe: el intento falla enseguida en vez de quedarse
    // esperando en una cola que se pierde al cerrar la app.
    mutations: { networkMode: 'always' },
  },
})

// La copia guardada en el navegador: es lo que se enseña sin conexión.
export const persistOptions = {
  persister: createAsyncStoragePersister({
    storage: window.localStorage,
    key: 'homenomicon-cache',
  }),
  maxAge: WEEK,
}

// Al salir no puede quedar en el dispositivo nada de lo leído.
export async function clearCache(): Promise<void> {
  queryClient.clear()
  await persistOptions.persister.removeClient()
}
