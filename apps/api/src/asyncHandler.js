// Express 4 no reenvía rechazos de promesas a next() automáticamente: sin
// esto, un error en un handler async se queda colgado sin responder al
// cliente en vez de devolver un 500.
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
