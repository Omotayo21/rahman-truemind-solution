const { User } = require('../models');

const signup = async (req, res) => {
  try {
    const { email, phone, referralCode } = req.body;
    
    if (email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) return res.status(400).json({ error: 'Email already exists' });
    }
    if (phone) {
      const existingUser = await User.findOne({ phone });
      if (existingUser) return res.status(400).json({ error: 'Phone number already exists' });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const newUser = new User({ email, phone, referralCode, otp });
    await newUser.save();

    res.status(201).json({ 
      message: 'Signup successful. Please verify with OTP.',
      otp: otp
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const verify = async (req, res) => {
  try {
    const { email, phone, otp } = req.body;
    const query = email ? { email } : { phone };
    const user = await User.findOne(query);

    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.otp !== otp) return res.status(400).json({ error: 'Invalid or expired OTP' });

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    res.json({ message: 'Verification successful', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  signup,
  verify
};
