import dns from "node:dns";
import ipaddr from "ipaddr.js";

const safeLookup = (hostname, options, callback) => {
  dns.lookup(
    hostname,
    {
      all: true,
      verbatim: true
    },
    (error, addresses) => {
      if (error) {
        return callback(error);
      }

      if (!addresses || addresses.length === 0) {
        return callback(
          new Error("Unable to resolve hostname")
        );
      }

      try {
        const allPublic = addresses.every(({ address }) => {
          const parsed = ipaddr.process(address);

          return parsed.range() === "unicast";
        });

        if (!allPublic) {
          return callback(
            new Error("Unsafe destination blocked")
          );
        }

        const candidates = addresses.filter(
          ({ family }) =>
            !options.family || family === options.family
        );

        if (candidates.length === 0) {
          return callback(
            new Error("No supported IP address found")
          );
        }

        if (options.all) {
          return callback(null, candidates);
        }

        return callback(
          null,
          candidates[0].address,
          candidates[0].family
        );

      } catch {
        return callback(
          new Error("Invalid destination address")
        );
      }
    }
  );
};

export default safeLookup;