import passport from "passport";
import session from "express-session";
import express from "express";
import { Strategy as LinkedInStrategy } from "passport-linkedin-oauth2";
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
  new LinkedInStrategy(
    {
      clientID: appConfig.LINKEDIN_CLIENT_ID,
      clientSecret: appConfig.LINKEDIN_CLIENT_SECRET,
      callbackURL: "http://127.0.0.1:3000/auth/linkedin/callback",
      scope: ["openid", "profile", "email"],
    },
    function (accessToken, refreshToken, profile, done) {
      return done(null, profile);
    },
  ),
);

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.get("/auth/linkedin", passport.authenticate("linkedin"));

app.get(
  "/auth/linkedin/callback",
  passport.authenticate("linkedin", {
    successRedirect: "/",
    failureRedirect: "/login",
  }),
);

app.listen(3000, () => console.log("Running on port 3000"));
