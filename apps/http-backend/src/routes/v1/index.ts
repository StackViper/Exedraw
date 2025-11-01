 import { Router }  from "express";
 import authRouter from "./Auth/auth"
const router:Router = Router();
router.use("/auth" ,authRouter);

export default router;  