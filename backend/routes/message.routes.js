const express = require('express');
const { isAuth } = require('../middleware/isAuth');
const { sendMessage, getMessage } = require('../controller/message.controller');
const router = express.Router();

router.post('/send', isAuth, sendMessage);
router.get('/getMsg/:id', getMessage);

module.exports = router;