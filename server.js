
const express = require('express');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const port = 3000;

app.use(express.static('public'));
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

let hotspotsData = {};

fs.readFile('public/hotspots.json', 'utf8', (err, data) => {
    if (err) {
        console.error(err);
        return;
    }
    hotspotsData = JSON.parse(data);
    console.log('hotspots.json file successfully processed.');
});

app.get('/api/hotspots', (req, res) => {
    res.json(hotspotsData);
});

app.post('/api/query', async (req, res) => {
    const { question } = req.body;

    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `Based on the provided Japan travel hotspots data, answer the following question: ${question}.\n\nData: ${JSON.stringify(hotspotsData)}`
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        res.json({ answer: text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to get answer from Gemini' });
    }
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
