// A-2'nin `@env` adı. Öteki adlar kökteki `env.d.ts`de (A-0); iki ambient
// bildirim birleşir, aynı ad iki yerde yazılmaz. `WS_URL` boş olabilir:
// adres `API_URL`den türetilir (wsAdresi.ts).
declare module '@env' {
  export const WS_URL: string;
}
