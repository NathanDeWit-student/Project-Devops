import express, { type Express } from "express";
import { connect } from "./database.ts";
import { examensRouter } from "./routers/examenrouter.ts";

const app: Express = express();

app.set("port", 3000);
app.use(express.json());
app.use("/examens", examensRouter());

async function main(): Promise<void> {
    try {
        await connect();
        app.listen(app.get("port"), (): void => {
            console.log("Server gestart op http://localhost:" + app.get("port"));
        });
    } catch (error: unknown) {
        console.error(error);
        process.exitCode = 1;
    }
}

main();
app.listen(app.get("port"), () => {
    console.log("Server started on http://localhost:" + app.get('port'));
});


