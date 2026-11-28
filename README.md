ParkFácil. Arrive with your spot held. Live parking availability in Bogotá with a 15-minute hold.
Live app Get started Architecture API Deploy


ParkFácil is a multi-tenant SaaS platform for live parking availability, rates and reservations. Drivers see which lots have room, hold a spot for 15 minutes and walk in with a ticket. Lot operators watch occupancy in real time and manage their own rates. A held spot that nobody claims frees itself.

It is a course project for Software Development Best Practices (Buenas Prácticas de Desarrollo de Software).

Language note. The product, its screens and the long-form documents in docs/ are in Colombian Spanish, because that is who the app is for. This README, the code, the commits and the pull requests are in English.

Three moves. One: see where there is room, because the map marks every lot with its free spots for cars and motorbikes. Two: hold yours, because you see the rate first and one tap puts the spot in your name. Three: arrive in 15 minutes, because a countdown shows what is left and the spot frees itself if you do not make it.

The plan. A parking lot drawn from above with cars and motorbikes in their bays: five spots free out of twelve. An empty bay is a free spot. Sensors report each entry and exit and the drawing changes by itself. Bays are marked free, held or taken.

On screen. Real captures with the demo data: the landing page and a lot detail with a held spot on desktop, and the map and My reservations on a phone. The app is phone first, from 375 px.

Built for everyone
Accessibility checklist: small screens, touch targets, keyboard, focus after an action, screen readers, not color alone, contrast, tab titles, reduced motion and language. Details in the table below.

The same checklist as text
Under the hood
Architecture, left to right. Who: drivers use the web app, admins use the lot panel, sensors report free or taken. Edge: Cloudflare serves parkfacil.app with DNS and HTTPS in front of an S3 static site, Cognito handles sign-in, IoT Core is the MQTT broker. Compute: API Gateway with a JWT authorizer calls 13 TypeScript Lambda functions. Data: a single multi-tenant DynamoDB table, EventBridge Scheduler to expire a hold at 15 minutes, and SES for confirmation emails. Everything runs in us-east-1.

Stack. Frontend: Next.js 16 static export, React 19, Tailwind CSS 4, Leaflet, Lucide. Backend: TypeScript on Lambda, Zod, esbuild. Data: DynamoDB single table and AWS IoT Core. Auth: Amazon Cognito with email and password and Google through the Hosted UI. Infrastructure: AWS SAM and CloudFormation, S3 with Cloudflare, EventBridge Scheduler. Quality: Biome, tsc, Vitest for unit and integration tests, GitHub Actions.

The detailed diagram, the data model and the decisions behind them are in docs/arquitectura.md.

Three commands and you are parked. Local, demo data, on port 5173. No AWS account and no keys.
01 Prerequisites
Node.js 22 or newer (see .nvmrc) and npm 10+
Git
Docker (optional): DynamoDB Local for the integration tests
AWS CLI v2 (only to deploy)
02 Run the frontend with demo data
No account or cloud resources needed. Without an API URL the app serves built-in demo parking lots.

git clone https://github.com/Sebas200702/parkfacil.git
cd parkfacil
npm install
npm run dev -w @parkfacil/web
Open http://localhost:5173. The gallery of base components is at http://localhost:5173/ui.

03 Run it against the real backend
Copy the example environment file and fill it in with the outputs of the deployed stack (see docs/despliegue.md, section 3):

cp apps/web/.env.example apps/web/.env.local
Variable	Stack output	Notes
NEXT_PUBLIC_API_URL	ApiUrl	Use /api locally together with API_PROXY_TARGET
API_PROXY_TARGET	ApiUrl	Development only. Proxies /api to avoid CORS
NEXT_PUBLIC_COGNITO_USER_POOL_ID	UserPoolId	Without it, no sign-in is required
NEXT_PUBLIC_COGNITO_CLIENT_ID	UserPoolClientId	
NEXT_PUBLIC_COGNITO_DOMAIN	CognitoDomain	Needed for "Continue with Google"
These are public identifiers, not secrets. Demo users are listed in docs/despliegue.md.

04 Scripts
Run these from the repository root.

Command	What it does
npm run lint	Biome check on the whole repository
npm run format	Biome check with automatic fixes
npm run typecheck	tsc in every workspace
npm test	Unit tests (Vitest)
npm run db:local	Starts DynamoDB Local in Docker on port 8000
npm run test:int	Integration tests. Needs DYNAMODB_ENDPOINT=http://localhost:8000
npm run build	Builds the frontend (apps/web/out) and bundles the Lambdas
npm run emulator:start, emulator:deploy, emulator:smoke	Try the whole stack locally in AWS Emulator
05 CI and deployment
CI (ci.yml) runs on every pull request and on pushes to main: lint, cfn-lint on the template, typecheck, unit tests, integration tests against DynamoDB Local, and build.
Deploy (deploy.yml) runs after each merge to main. It deploys the CloudFormation stack, builds the frontend with the stack outputs and syncs it to S3.
The site is a static export served from S3 behind Cloudflare. The full steps for the AWS Academy Learner Lab, the custom domain and Google sign-in are in docs/despliegue.md.
The repo layout
Repository directory. apps/web: Next.js frontend with the landing, driver app, admin panel and the /ui gallery. services/api: Lambda handlers, domain logic and the seed, sensor-sim and smoke scripts. infra: AWS SAM template. tools/emulator: scripts to deploy and smoke-test the stack in AWS Emulator. docs: API contract, architecture, deployment, user manual and screenshots. odd/tasks: task log for the backend MVP.

Read more
Document	Language	About
docs/sistema-de-diseno.md	Spanish	The design system behind the app and this README
docs/arquitectura.md	Spanish	Architecture, diagram and decisions
docs/api.md, docs/openapi.yaml	Spanish	API contract
docs/despliegue.md	Spanish	Emulator, Learner Lab, domain and Google sign-in
docs/manual-usuario.md	Spanish	User manual for drivers and admins
docs/uso-de-ia.md	Spanish	How AI was used and how it was verified
Park with us
Work on a feature/* branch and open a pull request against main. Keep pull requests small (around 400 lines) and follow the pull request template.
Write commits and pull requests in English, as small atomic Conventional Commits (feat(web): ..., fix(api): ...).
Every change needs green CI and a review by another team member before it is merged.
Never commit AWS credentials. Lab credentials only go in GitHub secrets.
The pictures in this README come from tools/readme-assets. Edit the page there and run node tools/readme-assets/render.mjs to redraw them (needs Chrome and npm install).
Your spot is waiting. Just arrive. ParkFácil, Bogotá, Colombia. Course project for Software Development Best Practices.

