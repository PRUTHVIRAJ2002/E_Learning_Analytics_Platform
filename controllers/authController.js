const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Render Login Page
exports.showLogin = (req, res) => {
    res.render("login");
};

exports.showRegister = (req, res) => {
    res.render("signup");
};


// Register User
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.redirect("/auth/login");
    } catch (err) {
        res.status(400).send("Error registering user");
    }
};

// Login User
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        let user = await User.findOne({ email });
        if (!user) return res.send("User does not exist");

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.send("Incorrect password");

        req.session.user = user;
        res.redirect("/analytics");

    } catch (err) {
        res.status(500).send("Login error");
    }
};

// Logout
exports.logoutUser = (req, res) => {
    req.session.destroy();
    res.redirect("/login");
};
