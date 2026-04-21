const express=require('express');
const { signupUser, logoutUser, loginUser, getAllUsers } = require('../controller/auth.controller');
const router=express.Router();

router.post('/signup',signupUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/getAll',getAllUsers)
module.exports=router;