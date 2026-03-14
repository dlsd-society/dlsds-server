const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const TwitterStrategy = require('passport-twitter').Strategy;
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Serialize/Deserialize
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// Google Strategy
// passport.use(
//   new GoogleStrategy(
//     {
//       clientID: process.env.GOOGLE_CLIENT_ID,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//       // callbackURL: "/api/user/auth/google/callback",
//       callbackURL: process.env.GOOGLE_CALLBACK_URL,
//     },
//     async (accessToken, refreshToken, profile, done) => {
//       try {
//         console.log(accessToken, refreshToken, profile, done);
//         // let user = await prisma.user.findUnique({
//         //   where: { providerId: profile.id },
//         // });
//         let user = await prisma.user.findFirst({
//           where: {
//             provider: 'google',
//             providerId: profile.id,
//           },
//         });
//         // if (!user) {
//         //   user = await prisma.user.create({
//         //     data: {
//         //       name: profile.displayName,
//         //       email: profile.emails[0].value,
//         //       provider: 'google',
//         //       providerId: profile.id,
//         //     },
//         //   });
//         // }

//         const email = profile.emails?.[0]?.value;

//         if (!email) {
//           return done(new Error('No email found from provider'), null);
//         }
//         if (!user) {
//           user = await prisma.user.create({
//             data: {
//               name: profile.displayName,
//               email,
//               provider: 'google',
//               providerId: profile.id,
//               profilePic: profile.photos?.[0]?.value,
//             },
//           });
//         } else if (!user.providerId) {
//           // Link existing email account to Google
//           user = await prisma.user.update({
//             where: { id: user.id },
//             data: {
//               provider: 'google',
//               providerId: profile.id,
//             },
//           });
//         }
//         return done(null, user);
//       } catch (err) {
//         done(err, null);
//       }
//     },
//   ),
// );

// Similar setup for GitHub, Facebook, Twitter...
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        if (!email) {
          return done(new Error('No email found'), null);
        }

        let user = await prisma.user.findFirst({
          where: {
            OR: [{ provider: 'google', providerId: profile.id }, { email }],
          },
        });

        if (!user) {
          user = await prisma.user.create({
            data: {
              name: profile.displayName,
              email,
              provider: 'google',
              providerId: profile.id,
              profilePic: profile.photos?.[0]?.value,
            },
          });
        } else if (!user.providerId) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: {
              provider: 'google',
              providerId: profile.id,
            },
          });
        }

        return done(null, user);
      } catch (err) {
        done(err, null);
      }
    },
  ),
);
