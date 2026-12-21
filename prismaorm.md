
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

// ==========================================
// ENUMS
// ==========================================

enum UserRole {
  ADMIN
  OWNER
}

enum TrackerStatus {
  ACTIVE
  INACTIVE
  OFFLINE
  MAINTENANCE
}

enum VehicleStatus {
  ACTIVE
  INACTIVE
  MAINTENANCE
}

enum TripStatus {
  PLANNED
  SCHEDULED
  IN_PROGRESS
  PAUSED
  COMPLETED
  CANCELLED
}

enum LocationSource {
  GPS
  NETWORK
  MANUAL
}

enum GeofenceType {
  RESTRICTED
  SAFE_ZONE
  WARNING_ZONE
}

enum GeofenceEventType {
  ENTERED
  EXITED
}

enum StopReason {
  REST
  FUEL
  TRAFFIC
  BREAKDOWN
  DELIVERY
  UNKNOWN
}

enum AlertType {
  SPEED_LIMIT
  GEOFENCE_ENTERED
  GEOFENCE_EXITED
  OFF_ROUTE
  LONG_STOP
  DEVICE_OFFLINE
  LOW_BATTERY
}

enum AlertSeverity {
  INFO
  WARNING
  CRITICAL
}

enum AlertStatus {
  NEW
  READ
  RESOLVED
}

enum OutboxStatus {
  PENDING
  PROCESSING
  PUBLISHED
  FAILED
}

// ==========================================
// USER
// ==========================================

model User {
  id           String   @id @default(uuid()) @db.Uuid
  name         String
  email        String   @unique
  passwordHash String
  role         UserRole @default(OWNER)
  isActive     Boolean  @default(true)

  vehicles     Vehicle[]
  trackers     Tracker[]
  trips        Trip[]
  geofences    Geofence[]
  alerts       Alert[]
  refreshTokens RefreshToken[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([role])
  @@index([createdAt])
}

// ==========================================
// REFRESH TOKEN
// ==========================================

model RefreshToken {
  id        String   @id @default(uuid()) @db.Uuid
  tokenHash String   @unique
  expiresAt DateTime
  revokedAt DateTime?

  userId String @db.Uuid
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@index([userId])
  @@index([expiresAt])
}

// ==========================================
// VEHICLE
// ==========================================

model Vehicle {
  id          String        @id @default(uuid()) @db.Uuid
  name        String
  plateNumber String        @unique
  vehicleType String
  make        String?
  model       String?
  year        Int?
  color       String?

  status VehicleStatus @default(ACTIVE)

  // Optional speed limit for this vehicle
  speedLimit Float?

  ownerId String @db.Uuid
  owner   User   @relation(fields: [ownerId], references: [id], onDelete: Restrict)

  tracker Tracker?
  trips   Trip[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([ownerId])
  @@index([status])
}

// ==========================================
// GPS TRACKER DEVICE
// ==========================================

model Tracker {
  id          String        @id @default(uuid()) @db.Uuid
  deviceId    String        @unique
  imei        String?       @unique
  name        String?
  manufacturer String?

  status TrackerStatus @default(INACTIVE)

  batteryLevel Float?
  lastSeenAt   DateTime?
  lastLatitude  Float?
  lastLongitude Float?

  ownerId String @db.Uuid
  owner   User   @relation(fields: [ownerId], references: [id], onDelete: Restrict)

  vehicleId String?  @unique @db.Uuid
  vehicle   Vehicle? @relation(fields: [vehicleId], references: [id], onDelete: SetNull)

  locations LocationPoint[]
  trips     Trip[]
  alerts    Alert[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([ownerId])
  @@index([status])
  @@index([lastSeenAt])
}

// ==========================================
// TRIP
// ==========================================

model Trip {
  id          String    @id @default(uuid()) @db.Uuid
  name        String?
  tripNumber  String    @unique

  status TripStatus @default(PLANNED)

  // Origin
  originName      String?
  originLatitude  Float
  originLongitude Float

  // Destination
  destinationName      String
  destinationLatitude  Float
  destinationLongitude Float

  // Trip statistics
  totalDistanceKm Float?
  averageSpeed    Float?
  maxSpeed        Float?
  durationSeconds Int?

  startedAt   DateTime?
  completedAt DateTime?
  scheduledAt DateTime?

  vehicleId String  @db.Uuid
  vehicle   Vehicle @relation(fields: [vehicleId], references: [id], onDelete: Restrict)

  trackerId String?  @db.Uuid
  tracker   Tracker? @relation(fields: [trackerId], references: [id], onDelete: SetNull)

  createdById String @db.Uuid
  createdBy   User   @relation(fields: [createdById], references: [id], onDelete: Restrict)

  locations      LocationPoint[]
  routePoints    RoutePoint[]
  stops          TripStop[]
  geofenceEvents GeofenceEvent[]
  alerts         Alert[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([vehicleId, status])
  @@index([trackerId])
  @@index([createdById, createdAt])
  @@index([status])
  @@index([startedAt])
}

// ==========================================
// LOCATION HISTORY
// Every GPS update creates a record
// ==========================================

model LocationPoint {
  id String @id @default(uuid()) @db.Uuid

  latitude  Float
  longitude Float

  altitude Float?
  speed    Float
  heading  Float?
  accuracy Float?

  source LocationSource @default(GPS)

  recordedAt DateTime
  receivedAt DateTime @default(now())

  trackerId String  @db.Uuid
  tracker   Tracker @relation(fields: [trackerId], references: [id], onDelete: Cascade)

  tripId String? @db.Uuid
  trip   Trip?   @relation(fields: [tripId], references: [id], onDelete: SetNull)

  alerts Alert[]

  @@index([trackerId, recordedAt])
  @@index([tripId, recordedAt])
  @@index([recordedAt])
}

// ==========================================
// GEOFENCE
// User-drawn polygon boundaries
// ==========================================

model Geofence {
  id          String       @id @default(uuid()) @db.Uuid
  name        String
  description String?

  type GeofenceType @default(RESTRICTED)

  // GeoJSON Polygon geometry
  // Coordinates use [longitude, latitude]
  polygon Json

  isActive Boolean @default(true)

  // Optional association with a specific vehicle
  // Null means the geofence applies to all
  // eligible vehicles owned by this user.
  ownerId String @db.Uuid
  owner   User   @relation(fields: [ownerId], references: [id], onDelete: Cascade)

  events GeofenceEvent[]
  alerts Alert[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([ownerId])
  @@index([type, isActive])
}

// ==========================================
// GEOFENCE EVENT
// Vehicle entered or exited a polygon
// ==========================================

model GeofenceEvent {
  id String @id @default(uuid()) @db.Uuid

  eventType GeofenceEventType

  latitude  Float
  longitude Float

  detectedAt DateTime @default(now())

  geofenceId String   @db.Uuid
  geofence   Geofence @relation(fields: [geofenceId], references: [id], onDelete: Cascade)

  tripId String? @db.Uuid
  trip   Trip?   @relation(fields: [tripId], references: [id], onDelete: SetNull)

  @@index([geofenceId, detectedAt])
  @@index([tripId, detectedAt])
}

// ==========================================
// PLANNED ROUTE POINTS
// ==========================================

model RoutePoint {
  id String @id @default(uuid()) @db.Uuid

  sequence  Int
  latitude  Float
  longitude Float

  tripId String @db.Uuid
  trip   Trip   @relation(fields: [tripId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@unique([tripId, sequence])
  @@index([tripId])
}

// ==========================================
// TRIP STOPS
// Records where the vehicle rested
// ==========================================

model TripStop {
  id String @id @default(uuid()) @db.Uuid

  latitude  Float
  longitude Float

  reason StopReason @default(UNKNOWN)

  startedAt   DateTime
  endedAt     DateTime?
  durationSeconds Int?

  tripId String @db.Uuid
  trip   Trip   @relation(fields: [tripId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())

  @@index([tripId, startedAt])
}

// ==========================================
// ALERTS
// ==========================================

model Alert {
  id String @id @default(uuid()) @db.Uuid

  type     AlertType
  severity AlertSeverity @default(WARNING)
  status   AlertStatus   @default(NEW)

  title       String
  message     String

  // Actual and permitted speed for speed alerts
  actualSpeed Float?
  speedLimit  Float?

  latitude  Float?
  longitude Float?

  metadata Json?

  userId String @db.Uuid
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  trackerId String?  @db.Uuid
  tracker   Tracker? @relation(fields: [trackerId], references: [id], onDelete: SetNull)

  tripId String? @db.Uuid
  trip   Trip?   @relation(fields: [tripId], references: [id], onDelete: SetNull)

  geofenceId String?   @db.Uuid
  geofence   Geofence? @relation(fields: [geofenceId], references: [id], onDelete: SetNull)

  locationPointId String?        @db.Uuid
  locationPoint   LocationPoint? @relation(fields: [locationPointId], references: [id], onDelete: SetNull)

  resolvedAt DateTime?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([userId, status, createdAt])
  @@index([trackerId, createdAt])
  @@index([tripId])
  @@index([type, createdAt])
}

// ==========================================
// TRANSACTIONAL OUTBOX
// Reliable Kafka event publishing
// ==========================================

model OutboxEvent {
  id String @id @default(uuid()) @db.Uuid

  eventType     String @db.VarChar(150)
  aggregateType String @db.VarChar(100)
  aggregateId   String @db.VarChar(100)

  payload Json

  status   OutboxStatus @default(PENDING)
  attempts Int          @default(0)

  nextAttemptAt DateTime  @default(now())
  publishedAt   DateTime?
  lastError     String?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([status, nextAttemptAt])
  @@index([aggregateType, aggregateId])
  @@index([createdAt])
}
