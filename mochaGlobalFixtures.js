'use strict';

// eslint-disable-next-line no-shadow
const { expect } = require('expect');
const prisma = require('./src/prisma');

function mochaGlobalSetup() {
  global.expect = expect;
}

async function mochaGlobalTeardown() {
  await prisma.$disconnect();
}

module.exports = {
  mochaGlobalSetup,
  mochaGlobalTeardown,
};
