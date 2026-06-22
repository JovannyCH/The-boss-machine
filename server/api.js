const express = require('express');
const app = require('../app');
const apiRouter = express.Router();

// Cal[l de functions from database
const { createMeeting, getAllFromDatabase, getFromDatabaseById, addToDatabase, updateInstanceInDatabase, deleteFromDatabasebyId, deleteAllFromDatabase } = require('./db.js');
const checkMillionDollarIdea = require('./checkMillionDollarIdea.js');

// API endpoints
// Minions endpoints
apiRouter.get('/minions', (req, res) => {
    res.send(getAllFromDatabase('minions'));
});

apiRouter.post('/minions', (req, res) => {
    const newMinion = addToDatabase('minions', req.body);
    if (newMinion) {
        res.status(201).send(newMinion);
    } else {
        res.status(400).send();
    }
});

apiRouter.get('/minions/:minionId', (req, res) => {
    const minion = getFromDatabaseById('minions', req.params.minionId);
    if (minion) {
        res.send(minion);
    } else {
        res.status(404).send();
    }
});

apiRouter.put('/minions/:minionId', (req, res) => {
    const existingMinion = getFromDatabaseById('minions', req.params.minionId);
    const updatedMinion = updateInstanceInDatabase('minions', { ...existingMinion, ...req.body, id:req.params.minionId });
    if (updatedMinion) {
        res.send(updatedMinion);
    } else {
        res.status(404).send();
    }
});

apiRouter.delete('/minions/:minionId', (req, res) => {
    const deletedMinion = deleteFromDatabasebyId('minions', req.params.minionId);
    if (deletedMinion) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
});

// Idea endpoints
apiRouter.get('/ideas', (req, res) => {
    res.send(getAllFromDatabase('ideas'));
});

apiRouter.post('/ideas', checkMillionDollarIdea, (req, res) => {
    const newIdea = addToDatabase('ideas', req.body);
    if (newIdea) {
        res.status(201).send(newIdea);
    } else {
        res.status(400).send();
    }
});

apiRouter.get('/ideas/:ideaId', (req, res) => {
    const idea = getFromDatabaseById('ideas', req.params.ideaId);
    if (idea) {
        res.send(idea);
    } else {
        res.status(404).send();
    }
});

apiRouter.put('/ideas/:ideaId', (req, res, next) => {
    const idea = getFromDatabaseById('ideas', req.params.ideaId);
    if (!idea) {
        return res.status(404).send();
    }
    next();
}, checkMillionDollarIdea, (req, res) => {
    const existingIdea = getFromDatabaseById('ideas', req.params.ideaId);
    const updatedIdea = updateInstanceInDatabase('ideas', { ...existingIdea, ...req.body, id: req.params.ideaId });
    if (updatedIdea) {
        res.send(updatedIdea);
    } else {
        res.status(404).send();
    }
});

apiRouter.delete('/ideas/:ideaId', (req, res) => {
    const deletedIdea = deleteFromDatabasebyId('ideas', req.params.ideaId);
    if (deletedIdea) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
});

// Meetings endpoints
apiRouter.get('/meetings', (req, res) => {
    res.send(getAllFromDatabase('meetings'));
});

apiRouter.post('/meetings', (req, res) => {
    // createMeeting() generates a random meeting object (time, date, note, etc.)
    // but it does NOT save it to the database on its own.
    // We pass its result directly into addToDatabase so it gets persisted,
    // and addToDatabase returns the saved instance with its assigned id.
    const newMeeting = addToDatabase('meetings', createMeeting());
    if (newMeeting) {
        res.status(201).send(newMeeting);
    } else {
        res.status(404).send();
    }
});

apiRouter.delete('/meetings', (req, res) => {
    const deletedMeetings = deleteAllFromDatabase('meetings');
    if (deletedMeetings) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
});

// Work endpoints
apiRouter.get('/minions/:minionId/work', (req, res) => {
    // Check if the minion exists before looking for their work
    const minion = getFromDatabaseById('minions', req.params.minionId);
    // If no minion was found with that id, respond with 404
    if (!minion) {
        return res.status(404).send();
    }
    // Get all work tasks from the database, then keep only the ones
    // that belong to this specific minion by matching minionId
    const work = getAllFromDatabase('work').filter(w => w.minionId === req.params.minionId);
    // Send the filtered work array back to the client
    res.send(work);
});

apiRouter.post('/minions/:minionId/work', (req, res) => {
    // Check that the minion exists before creating work for them
    const minion = getFromDatabaseById('minions', req.params.minionId);
    if (!minion) {
        return res.status(404).send();
    }
    // Attach the minionId from the URL to the work object from the request body,
    // then save it to the database
    const newWork = addToDatabase('work', { ...req.body, minionId: req.params.minionId});
    res.status(201).send(newWork);
});

apiRouter.put('/minions/:minionId/work/:workId', (req, res) => {
    // First if: verify the minion exists before attempting any update.
    // If the minionId in the URL doesn't match any minion, there's nothing to update.
    const minion = getFromDatabaseById('minions', req.params.minionId);
    if (!minion) {
        return res.status(404).send();
    }

    // Second if: make sure the minionId inside the request body matches the one in the URL.
    // Without this check, someone could send a body with a different minionId
    // and accidentally reassign the work to another minion.
    if (req.body.minionId !== req.params.minionId) {
        return res.status(400).send();
    }

    // Both checks passed — now it's safe to update the work in the database.
    // updateInstanceInDatabase uses req.body.id to find the work item and replace it.
    // It returns the updated object if successful, or null if the workId doesn't exist.
    const updateWork = updateInstanceInDatabase('work', req.body);
    if (updateWork) {
        res.send(updateWork);
    } else {
        res.status(400).send();
    }
});

apiRouter.delete('/minions/:minionId/work/:workId', (req, res) => {
    // Verify the minion exists before attempting to delete their work
    const minion = getFromDatabaseById('minions', req.params.minionId);
    if (!minion) {
        return res.status(404).send();
    }

    // Attempt to delete the work item by its id from the URL.
    // deleteFromDatabasebyId returns true if deleted, false if not found.
    const deletedWork = deleteFromDatabasebyId('work', req.params.workId);
    if (deletedWork) {
        // 204 means success with no content to send back
        res.status(204).send();
    } else {
        // Work item with that id was not found in the database
        res.status(404).send();
    }
});

module.exports = apiRouter;
