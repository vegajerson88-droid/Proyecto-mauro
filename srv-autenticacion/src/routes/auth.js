import {Router} from 'express';
import {needDb, startGoogleLogin, googleCallback, exchangeOAuthCode, oauthResult, profile} from '../controllers/auth.js';
import {verificarToken} from '../middleware/verificarToken.js';

const router=Router();

router.get('/google',needDb,startGoogleLogin);
router.get('/google/callback',needDb,googleCallback);
router.post('/oauth/token',needDb,exchangeOAuthCode);
router.get('/oauth/resultado',oauthResult);
router.get('/perfil',verificarToken,profile);

export default router;
