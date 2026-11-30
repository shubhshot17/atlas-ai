import type { RequestHandler } from "express";
import { expressjwt } from "express-jwt";
import jwksRsa from "jwks-rsa";
import { auth0Audience, auth0Domain } from "../config/env.js";

export const optionalDemoAuth: RequestHandler = (request, _response, next) => {
  if (!auth0Domain || !auth0Audience) {
    next();
    return;
  }
  verifyAccessToken(request, _response, next);
};

const verifyAccessToken: RequestHandler = auth0Domain && auth0Audience
  ? expressjwt({
      secret: jwksRsa.expressJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: `https://${auth0Domain}/.well-known/jwks.json`,
      }),
      audience: auth0Audience,
      issuer: `https://${auth0Domain}/`,
      algorithms: ["RS256"],
      credentialsRequired: false,
    })
  : (_request, _response, next) => next();
