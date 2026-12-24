// SPDX-License-Identifier: AGPL-3.0-or-later
import cluster from 'cluster';

import * as Sentry from '@sentry/node';
import cookieParser from 'cookie-parser';
import session from 'cookie-session';
import express, { type Request, type Response, type NextFunction } from 'express';
import methodOverride from 'method-override';
import mongoose from 'mongoose';
import multer from 'multer';
import passport from 'passport';

import { UserError } from '../exceptions';
import { logger, config, success, error } from '../utils';
import { DATABASE_NOT_READY } from '../utils/error-messages';
import admin from './admin';
import apps from './apps';
import auth from './auth';
import categories from './categories';
import discover, { discoverV5 } from './discover';
import manage from './manage';
import revisions from './revisions';
import rss from './rss';
import stats from './stats';
import users from './users';
import '../db'; // Make sure the database connection gets setup

export function setup() {
  logger.info(`OpenStore api version ${config.version}`);

  if (config.sentry) {
    Sentry.init({
      release: `openstore-api@${config.version}`,
      dsn: config.sentry,
    });
  }

  const app = express();
  app.disable('x-powered-by');

  // Registered before the production host redirect: the container healthcheck calls it with Host 127.0.0.1.
  app.get('/api/health', (req: Request, res: Response) => {
    if (mongoose.connection.readyState !== 1) {
      error(res, DATABASE_NOT_READY, 503);
      return;
    }

    success(res, { id: cluster.worker ? cluster.worker.id : null });
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    // Setup cors
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, X-Source');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    next();
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (process.env.NODE_ENV === 'production') {
      // Redirect to the main domain
      const host = config.server.host.replace('https://', '').replace('http://', '');

      // `api` is what the docker-compose file uses for internal communication between containers.
      if (req.headers.host !== host && host !== 'api') {
        res.redirect(301, config.server.host + req.originalUrl);
      } else {
        next();
      }
    } else {
      next();
    }
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    req.apiVersion = 2;
    if (req.originalUrl.startsWith('/api/v3')) {
      req.apiVersion = 3;
    } else if (req.originalUrl.startsWith('/api/v4')) {
      req.apiVersion = 4;
    } else if (req.originalUrl.startsWith('/api/v5')) {
      req.apiVersion = 5;
    }

    next();
  });

  app.use(cookieParser());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(methodOverride());
  app.use(
    session({
      secret: config.server.session_secret,
      name: 'opensession',
      maxAge: 604800000, // 7 days in miliseconds
    }),
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.use('/auth', auth);
  app.use('/api/users', users);
  app.use('/rss', rss);

  app.use('/api/v3/apps', apps);
  app.use('/api/v3/stats', stats);
  app.use('/api/v3/manage', manage);
  app.use('/api/v3/discover', discover);
  app.use('/api/v3/revisions', revisions);
  app.use('/api/v3/categories', categories);

  app.use('/api/v4/apps', apps);
  app.use('/api/v4/stats', stats);
  app.use('/api/v4/manage', manage);
  app.use('/api/v4/discover', discover);
  app.use('/api/v4/revisions', revisions);
  app.use('/api/v4/categories', categories);
  app.use('/api/v4/admin', admin);

  app.use('/api/v5/discover', discoverV5);

  app.use(express.static(config.server.static_root));

  // TODO move redirects to nginx
  app.get('/telegram', (req: Request, res: Response) => {
    // Short link
    res.redirect(301, config.telegram);
  });

  app.get('/app/openstore.mzanetti', (req: Request, res: Response) => {
    // Redirect old app name
    res.redirect(301, `${config.server.host}/app/openstore.openstore-team`);
  });

  app.get('/manage/create', (req: Request, res: Response) => {
    // Redirect old create page
    res.redirect(301, `${config.server.host}/submit`);
  });

  app.get('/docs', (req: Request, res: Response) => {
    // Redirect docs page to the about page
    // Using a 302 because the docs page may come back in the future
    res.redirect(302, `${config.server.host}/about`);
  });

  app.get('/logged-in', (req: Request, res: Response) => {
    if (req.isAuthenticated()) {
      if (!req.query.apiKey && req.headers['user-agent'] && req.headers['user-agent'].startsWith('OpenStore App')) {
        res.redirect(`/logged-in?apiKey=${req.user.apikey}`);
        return;
      }

      success(res, { 'logged-in': 'ok' });
      return;
    }

    res.redirect('/login');
  });

  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        error(res, 'An unexpected file field was received', 400);
        return;
      }
      error(res, 'File upload error', 400);
      return;
    }

    if (err instanceof UserError) {
      error(res, err.message, err.httpCode);
      return;
    }

    next(err);
  });

  app.use((req: Request, res: Response) => {
    error(res, 'Route not found', 404);
  });

  Sentry.setupExpressErrorHandler(app);

  if (process.env.NODE_ENV !== 'testing' && process.env.NODE_ENV !== 'ci') {
    app.listen(config.server.port, config.server.ip);
    logger.debug(`listening on ${config.server.ip}:${config.server.port}`);
  }

  return app;
}
