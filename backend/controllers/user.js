import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { inngest } from '../inngest/client.js';

export const signup = async (req, res) => {
    const { email, password, skills = [] } = req.body;
    try {
        const hashedPassword = await bcrytp.hash(password, 10);
        const user = await User.create({ email, password: hashedPassword, skills })

        //Fire inngest event

        await inngest.send({
            name: 'user/signup',
            data: {
                email
            }
        });

        const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET);

        res.json({ user, token });
    }
    catch (err) {
        return res.status(500).json({ message: 'Error creating user', error: err.message });
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = User.findOne({ email })
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign(
            { _id: user._id, role: user.role },
            process.env.JWT_SECRET,
        );

        res.json({ user, token });

    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
}

export const logout = async (req, res) => {
    try {
        const token = req.headers.authorization.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) return res.status(401).json({ message: 'Invalid token' });
        });

        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error logging out', error: error.message });
    }
}

export const updateUser = async (req, res) => {
    const { skills = [], role, email } = req.body;
    try {
        if (req.user?.role !== "admin") {
            return res.status(403).json({ message: 'Forbidden' });
        }
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });

        await User.updateOne({ email },
            { skills: skills.length ? skills : user.skills, role }
        )
        res.json({ message: 'User updated successfully' });
    }
    catch (err) {
        return res.status(500).json({ message: 'Error updating user', error: err.message });
    }
}

export const getUsers = async (req, res) => {
    try {
        if (req.user?.role !== "admin") {
            return res.status(403).json({ message: 'Forbidden' });
        }
        const users = await User.find().select('-password');
        res.json(users);
    }
    catch (err) {
        return res.status(500).json({ message: 'Error fetching users', error: err.message });
    }
}