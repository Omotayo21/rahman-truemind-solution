const { Food } = require('../models');

const getFoods = async (req, res) => {
  try {
    const foods = await Food.find({ isAvailable: true });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createFood = async (req, res) => {
  try {
    const newFood = new Food(req.body);
    await newFood.save();
    res.status(201).json(newFood);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getFoods,
  createFood
};
