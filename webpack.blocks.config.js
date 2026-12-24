/**
 * Webpack config for `start:blocks`.
 *
 * Adjusts the webpack-dev-server setup that `wp-scripts start --hot` uses for
 * blocks. Settings come from `.env.local`.
 */

/**
 * External dependencies
 */
// `quiet` hides dotenv's "injected env" log line.
require('dotenv').config({ path: '.env.local', quiet: true });

/**
 * WordPress dependencies
 */
const config = require('@wordpress/scripts/config/webpack.config');

const DEFAULT_DEV_SERVER_PORT = 8887;

/**
 * Parse a TCP port from an env value, or return the fallback if it isn't one.
 *
 * @param {string|undefined} value    Raw env value.
 * @param {number}           fallback Port to use when `value` is invalid.
 * @return {number} A valid port.
 */
const toPort = (value, fallback) => {
	// Digits only: parseInt would read '8888foo' as 8888, and Number would accept hex.
	const port = /^\d+$/.test(String(value ?? '')) ? Number(value) : NaN;
	return Number.isInteger(port) && port >= 1 && port <= 65535
		? port
		: fallback;
};

const devServerPort = toPort(
	process.env.BLOCKS_DEV_SERVER_PORT,
	DEFAULT_DEV_SERVER_PORT
);

/**
 * Apply the dev-server fixes to a single webpack config.
 *
 * @param {Object} singleConfig A webpack configuration object.
 * @return {Object} The same config, with the dev-server changes applied.
 */
const fixDevServer = (singleConfig) => {
	// Only the script config has a devServer.
	if (!singleConfig || !singleConfig.devServer) {
		return singleConfig;
	}

	/*
	 * wp-scripts adds a `/build` proxy hardcoded to localhost:8887. Block HMR
	 * doesn't need it, and with a custom port it would hit another server.
	 */
	delete singleConfig.devServer.proxy;

	// Configurable so several sites can run the dev server at once.
	singleConfig.devServer.port = devServerPort;

	/*
	 * Accept WP_HOST as well as localhost (IP addresses are always accepted). This
	 * is narrower than 'all', which would expose the port to DNS rebinding on the
	 * network.
	 */
	singleConfig.devServer.allowedHosts = [
		'localhost',
		...(process.env.WP_HOST ? [process.env.WP_HOST] : []),
	];

	return singleConfig;
};

/*
 * `--experimental-modules` makes the stock config export an array of configs
 * ([ scriptConfig, moduleConfig ]); otherwise it's a single object.
 */
module.exports = Array.isArray(config)
	? config.map(fixDevServer)
	: fixDevServer(config);
