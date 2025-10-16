/*This is a simple implementation of "Personal Budget Project"
from codecademy. Todo:
- Implement modules as a lot of code could be refactored into 
a small number of helpers.
- Create the frontend.
- Add a database for data persistence.
- Add sign in and login page for multiple users.
- Create a general dashboard that shows the average allocation
for each envelope to extract some analytical data.*/

import express from "express";

// Import envelopes
import envelopes from "./envelopes.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Retrieve all envelopes
app.get("/", (req, res, next) => {
  res.status(200).json({ envelopes });
});

// Create a new envelope
app.post("/", (req, res, next) => {
  // Check for the envelope name
  if (!req.body.envelopeName) {
    return res.status(400).json({ message: "Please provide an envelope name" });
  }
  const { envelopeName, balance } = req.body;

  // Check if the envelope already exists
  if (envelopeName in envelopes) {
    return res.status(404).json({ message: "Envelope already exists." });
  }

  envelopes[envelopeName] = balance;
  res.status(201).json({
    message: "Envelope created",
    [envelopeName]: envelopes[envelopeName],
  });
});

// Delete one envelope
app.delete("/", (req, res, next) => {
  const { envelopeName } = req.body;
  // Check if the envelope exists
  if (!envelopeName || !envelopeName in envelopes) {
    return res.status(404).json({ message: `Envelope doesn't exists` });
  }

  delete envelopes[envelopeName];
  res.status(204).json({ message: "Envelope deleted" });
});

// Add funds to an envelope
app.post("/add-funds", (req, res, next) => {
  const envelope = req.body.envelope;
  // Send response in case the envelope doesn't exist
  if (!envelope || !envelope in envelopes) {
    return res
      .status(404)
      .json({ message: "You have to provide a valid envelope name" });
  }

  envelopes[envelope] += req.body.amount;
  res.status(200).json({
    message: `The amount of $${req.body.amount} was add into ${envelope} envelope. The envelope balance is now $${envelopes[envelope]}`,
  });
});

// Transfer funds from one envelope to another
app.post("/transfer", (req, res, next) => {
  const { origin, destination, amount } = req.body;
  if (!origin || !destination || !amount) {
    return res
      .status(404)
      .json({ message: "Cannot perform the transfer without correct data" });
  }

  // Check if both envelopes exists
  if (!origin in envelopes || !destination in envelopes) {
    return res
      .status(404)
      .json({ message: `One or more envelopes doesn't exists` });
  }

  // Check if the origin envelope have enough funds to transfer from.
  if (envelopes[origin] < amount) {
    return res.status(404).json({
      message: `The envelope doesn't have enough money to make the transfer`,
    });
  }

  // Perform the transfer
  envelopes[origin] -= amount;
  envelopes[destination] += amount;

  res.status(200).json({
    message: "Sucessfull",
    [origin]: envelopes[origin],
    [destination]: envelopes[destination],
  });
});

// Retrieve a single envelope
app.get("/:envelope", (req, res, next) => {
  const envelope = req.params.envelope;
  // Check if the envelope exists
  if (!envelope in envelopes) {
    return res.status(404).json({ message: "Envelope not found." });
  }

  res.status(200).json({ [envelope]: envelopes[envelope] });
});

app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
});
