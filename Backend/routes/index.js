const express = require('express');

const router = express.Router();

const questionroute = require('./questionroute');
const leaderboardroute = require('./leaderboardroute');
const usersignroute = require('./usersignroute');
const teacherQuestionRoute = require('./teacherquestionroute');
const categoryRoute = require('./categoryroute');
const instituteRoute = require('./instituteroute');
const listRoute = require('./listroute');
const scoreRoute = require('./scoreroute');
const classRoute = require('./classroute')
const schoolRoute =require('./schoolroute')
const groupQuestion = require('./groupquestionroute')
const bundleroute = require('./bundleroute')
const devRoute = require('./devroute')
const zaloRoute = require("./zaloRoute");
const aiRoute = require('./aiRoutes');
const aiFileRoute = require('./aiFileUploadRoutes')

router.use('/questions', questionroute);
router.use('/leaderboard', leaderboardroute);
router.use('/user', usersignroute);
router.use('/institute', instituteRoute);

router.use('/teacherquestions', teacherQuestionRoute);
router.use('/categories', categoryRoute);
router.use('/bundles', bundleroute);
router.use('/groupquestions', groupQuestion);
router.use('/class', classRoute);
router.use('/list', listRoute);
router.use('/score', scoreRoute);
router.use('/school',schoolRoute)
router.use('/prod',devRoute)
router.use("/zalo", zaloRoute);
router.use("/ai", aiRoute);
router.use("/aifile", aiFileRoute);
module.exports = router;
