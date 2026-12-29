import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "classmate";

export const collections = {
  USERS: "users",
  QUESTIONS: "questions",
  RESOURCES: "resources",
  ANNOUNCEMENTS: "announcements",
  CLUB_REGISTRATIONS: "club_registrations",
  CONTACT_MESSAGES: "contact_messages",
};

export function isMongoConfigured() {
  return Boolean(
    uri &&
      !uri.includes("<username>") &&
      !uri.includes("<password>") &&
      !uri.includes("cluster0.example.mongodb.net")
  );
}

let clientPromise;

function getClientPromise() {
  if (!isMongoConfigured()) {
    throw new Error(
      "MongoDB URI is still a placeholder. Please set a valid MONGODB_URI in .env."
    );
  }

  if (process.env.NODE_ENV === "development") {
    if (!globalThis._classmateMongoClientPromise) {
      const client = new MongoClient(uri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true,
        },
      });
      globalThis._classmateMongoClientPromise = client.connect();
    }
    return globalThis._classmateMongoClientPromise;
  }

  if (!clientPromise) {
    const client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    clientPromise = client.connect();
  }
  return clientPromise;
}

export const dbConnect = async (cname) => {
  const client = await getClientPromise();
  return client.db(dbName).collection(cname);
};
