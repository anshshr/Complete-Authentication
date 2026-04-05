import passport from "passport";
import session from "express-session";
import express from "express";
import { Strategy as GitHubStrategy } from "passport-github2";
import { appConfig } from "./config/config.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "ansh",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user!));

passport.use(
  new GitHubStrategy(
    {
      clientID: appConfig.GITHUB_CLIENT_ID,
      clientSecret: appConfig.GITHUB_CLIENT_SECRET,
      callbackURL: "http://localhost:3000/auth/github/callback",
      scope: ["openid", "profile", "email"],
    },
    function (accessToken, refreshToken, profile, done) {
      console.log("accessToken :", accessToken);
      console.log("refreshToken : ", refreshToken);
      console.log("profile : ", profile);
      return done(null, profile);
    },
  ),
);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.get(
  "/auth/github",
  passport.authenticate("github", { scope: ["user:email"] }),
  (req, res) => {
    console.log("auth/github ki body", req.body);

    res.send("authenticating via github");
  },
);

app.get(
  "/auth/github/callback",
  passport.authenticate("github", {
    successRedirect: "/getdata",
    failureRedirect: "/",
    prompt: "Are you sure",
  }),
  (req, res) => {
    console.log("auth/github/callback ki body", req.body);

    res.send("authenticated via github");
  },
);

app.get("/getdata", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Pehle login karo" });
  }

  res.json(req.user);
});
app.listen(3000, () => console.log("Running on port 3000"));
