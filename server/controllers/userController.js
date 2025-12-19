const User = require('../models/User');

exports.getUsers = async (req,res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateUserRole = async (req,res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    user.role = role;
    await user.save();
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.deleteUser = async (req,res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
