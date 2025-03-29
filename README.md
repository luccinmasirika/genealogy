# App Genealogy

This is a monorepo project using [Turborepo](https://turbo.build/repo) and [Yarn](https://yarnpkg.com/) workspaces.

## About the Project

A family genealogy application built on the Cardano blockchain. This project helps users identify family members and organize family events in a decentralized way.

### Key Features

- **Decentralized Family Tree**: Users can create and manage a family tree that is stored on the Cardano blockchain, ensuring data integrity and security.
- **Event Organization**: The application allows users to plan and organize family events, such as reunions or celebrations, with features for RSVP and event details.
- **User Profiles**: Each family member can have a profile that includes personal information, photos, and connections to other family members.
- **Blockchain Benefits**: Utilizing the Cardano blockchain provides transparency and trust, allowing users to verify relationships and family history without relying on a central authority.
- **Community Engagement**: Users can share stories, photos, and memories, fostering a sense of community and connection among family members.

### Description

This project allows users to identify family members and organize family events in a decentralized manner. By leveraging the Cardano blockchain, the application ensures that all data is secure, immutable, and accessible to authorized users. The goal is to create a platform that not only serves as a family tree but also as a hub for family interactions and event planning.

## Project Structure

- `apps/web` - Next.js web application
- `apps/api` - API application
- `packages/*` - Shared packages and utilities

## Getting Started

First, install dependencies:

```bash
yarn install
```

Then, run the development server:

```bash
yarn dev
```

This will start both the web application and API in development mode.

## Available Scripts

- `yarn dev` - Start all applications in development mode
- `yarn build` - Build all applications
- `yarn lint` - Run linting across all packages and applications
- `yarn format` - Format code using Prettier

## Learn More

To learn more about the technologies used in this project:

- [Turborepo Documentation](https://turbo.build/repo/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Yarn Documentation](https://yarnpkg.com/getting-started)
