import { Router } from "express";
import { getexamens, getexamenById, createexamen, deleteexamen } from "../database.ts";
import type { examen } from "../types.ts";

export function examensRouter(): Router {
    const router: Router = Router();

    router.get("/", async (req, res): Promise<void> => {
        const examens: examen[] = await getexamens();
        res.json(examens);
    });

    router.get("/:id", async (req, res): Promise<void> => {
        const id: number = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ error: "Ongeldig id." });
            return;
        }

        const examen: examen | undefined = await getexamenById(id);
        if (examen) {
            res.json(examen);
        } else {
            res.status(404).json({ error: "examen niet gevonden." });
        }
    });

    router.post("/", async (req, res): Promise<void> => {
        const olod: unknown = req.body?.olod;
        const datum: unknown = req.body?.datum;
        const beschrijving: unknown = req.body?.beschrijving;
        if (typeof olod !== "string" || olod.trim().length === 0 || olod.length > 100) {
            res.status(400).json({ error: "Geef een examen van 1 tot 100 tekens." });
            return;
        }
        if (typeof datum !== "string" || datum.trim().length === 0 || datum.length > 100) {
            res.status(400).json({ error: "Geef een datum van dd/mm/yyyy uu:mm." });
            return;
        }
        if (typeof beschrijving !== "string" || beschrijving.trim().length === 0 || beschrijving.length > 255) {
            res.status(400).json({ error: "Geef een examen van 1 tot 255 tekens." });
            return;
        }

        const examen: examen | undefined = await createexamen(olod.trim(), datum.trim(),beschrijving.trim());
        if (!examen) {
            res.status(500).json({ error: "examen kon niet worden aangemaakt." });
            return;
        }
        res.status(201).json(examen);
    });

    router.delete("/:id", async (req, res): Promise<void> => {
        const id: number = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ error: "Ongeldig id." });
            return;
        }

        const examen: examen | undefined = await getexamenById(id);
        if (!examen) {
            res.status(404).json({ error: "examen niet gevonden." });
            return;
        }
        await deleteexamen(id);
        res.status(204).send();
    });

    return router;
}

