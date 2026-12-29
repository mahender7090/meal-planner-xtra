import { createYoga } from 'graphql-yoga';
import { BackendClient } from './backend';
import type { Config } from './config';
import { buildSchema } from './schema';

export function createBff(cfg: Config, fetchImpl?: typeof fetch) {
  return createYoga({ schema: buildSchema(new BackendClient(cfg, fetchImpl)), graphqlEndpoint: '/graphql', landingPage: false, maskedErrors: false, logging: process.env.NODE_ENV !== 'test' });
}
