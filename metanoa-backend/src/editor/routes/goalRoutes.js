const express = require('express');
const GoalController = require('../controllers/goalController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();


// Create an instance of the controller
const goalController = new GoalController();

// POST /api/goals/match - Match assessment input to therapy goals using AI
router.post('/match', authenticateRequest, goalController.matchGoals.bind(goalController));

// POST /api/goals/patient/:patientId - Add goals for a specific patient
router.post('/add-goals/:clientId/:departmentId', authenticateRequest, goalController.addGoals.bind(goalController));

// GET /api/goals/client/:clientId/department/:departmentId - Get goals for a client in a specific department
router.get('/client/:clientId/department/:departmentId', authenticateRequest, goalController.getGoals.bind(goalController));

router.put('/:goalId', authenticateRequest, goalController.updateGoal.bind(goalController));

//Delete goal
router.delete('/:goalId', authenticateRequest, goalController.deleteGoal.bind(goalController));


//GET goals generated from assessment report
router.get('/assessment-goals/:clientId/:departmentId', authenticateRequest, goalController.getGoalsFromAssessmentReport.bind(goalController));

//GET AI matched goals
router.get('/ai-matched-goals/:clientId/:departmentId', authenticateRequest, goalController.getAIMatchedGoals.bind(goalController));

//Start goal
router.put('/start/:goalId', authenticateRequest, goalController.startGoal.bind(goalController));

//Review goal
router.post('/review/:goalId', authenticateRequest, goalController.reviewGoal.bind(goalController));

//Load goal review history
router.get('/review-history/:goalId', authenticateRequest, goalController.getGoalReviewHistory.bind(goalController));

//delete goal review
router.delete('/review/:reviewId', authenticateRequest, goalController.deleteGoalReview.bind(goalController));

//Complete goal
router.put('/complete/:goalId', authenticateRequest, goalController.completeGoal.bind(goalController));

//Update goal summary
router.put('/summary/:goalId', authenticateRequest, goalController.updateGoalSummary.bind(goalController));

//Generate goal summary
router.get('/generate-summary/:goalId', authenticateRequest, goalController.generateGoalSummary.bind(goalController));

//get goalscores - combined
router.get('/goal-scores/:clientId/:departmentId', authenticateRequest, goalController.getGoalScores.bind(goalController));

//get goalscores - by goal
router.get('/scores-by-goal/:goalId', authenticateRequest, goalController.getGoalScoresByGoal.bind(goalController));

//Delete suggested goal
router.delete('/suggested-goal/:goalId', authenticateRequest, goalController.deleteSuggestedGoal.bind(goalController));

//Delete assessment goal
router.delete('/assessment-goal/:goalId', authenticateRequest, goalController.deleteAssessmentGoal.bind(goalController));

module.exports = router;
