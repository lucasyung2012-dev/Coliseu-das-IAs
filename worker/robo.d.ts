/** Tipos do robô (worker/robo.js), só para os testes importarem o arquivo. */
declare const robo: {
  fetch(pedido: Request, env: { GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string }): Promise<Response>;
};
export default robo;
