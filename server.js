const jsonServer = require("json-server");
const server = jsonServer.create();
const router = jsonServer.router("db.json");
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

// -----------------------------
// ENDPOINT: PRECHECK (GET challenge)
// -----------------------------
server.post("/webauthn", (req, res) => {
    const { purpose } = req.body;
    const db = router.db;
    const record = db.get("webauthnPrecheck").find({ purpose }).value();

    if (record) {
        // Devuelve challenge y allowCredentials
        res.json(record);
    } else {
        res.status(404).json({ error: "Precheck not found" });
    }
});

// -----------------------------
// ENDPOINT: VERIFY (POST credential)
// -----------------------------
server.post("/web/authn/precheck/verify", (req, res) => {
    const { id } = req.body;

    if (!id) {
        return res.status(400).json({ error: "Missing credential ID" });
    }

    // Guardar intento en db.json
    const db = router.db;
    db.get("webauthnVerify").push(req.body).write();

    // Simulamos que la verificación pasó
    res.json({ success: true });
});

// -----------------------------
// RUTAS DEL JSON SERVER
// -----------------------------
server.use(router);

// -----------------------------
// LEVANTAR EL SERVIDOR
// -----------------------------
const PORT = 4000;
server.listen(PORT, () => {
    console.log(`JSON Server running on http://localhost:${PORT}`);
});
