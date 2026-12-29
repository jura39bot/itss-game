// Driving model of OpenRally (https://github.com/TensorDriftStudio/OpenRally), MIT licence, Copyright (c) 2026 OpenRally Contributors.
// Turned from TypeScript into one module with esbuild; one change: the stage tells what the ground is (surfaceAt). Full licence: ../licences/openrally-LICENSE.txt
// src/config/vehicle.ts
var MS_TO_KMH = 3.6;
var BRAKE_SPEED_THRESHOLD = 0.5;
var REVERSE_TRANSITION_SPEED = 0.4;
var GEAR_RATIOS = [0, 2.7, 2.3, 1.75, 1.3, 0.95];
var SHIFT_UP_SPEEDS = [0, 40, 80, 130, 180, 999];
var SHIFT_DOWN_SPEEDS = [0, 0, 30, 70, 120, 170];
var GEAR_MAX_SPEEDS = [0, 52, 105, 150, 198, 250];
var REVERSE_MAX_SPEED = 45;
var SAND_ELEVATION_THRESHOLD = -5;
var AIR_DENSITY = 1.225;
var DEFAULT_DRAG_COEFFICIENT = 0.48;
var DEFAULT_FRONTAL_AREA = 2;
var AERO_FORCE_SCALE = 0.1;
var DEFAULT_CHASSIS_DYNAMICS = {
  maxRollAngle: 0.085,
  // ~4.9 degrees
  rollStiffness: 1,
  maxPitchDive: 0.055,
  // ~3.1 degrees
  maxPitchSquat: 0.045,
  // ~2.6 degrees
  pitchStiffness: 1,
  naturalFrequency: 10.5,
  // rad/s (~1.67 Hz)
  dampingRatio: 0.9,
  // Plush, critically-damped rally suspension
  heaveMultiplier: 0.32
  // Smooth heave absorption over rough terrain
};
var DEFAULT_VEHICLE_CONFIG = {
  chassisMass: 150,
  chassisSize: [2, 0.6, 4],
  weightDistribution: {
    frontBias: 0.53,
    engineOffsetZ: 0.8,
    engineOffsetY: -0.18,
    centerOfMassZ: 0.08,
    centerOfMassY: -0.36
  },
  engine: {
    maxForce: 420,
    // AWD powered
    maxSpeed: 240
  },
  drivetrain: {
    frontBias: 0.5
    // 50/50 AWD
  },
  brakes: {
    maxForce: 18,
    // Firm and responsive braking with balanced weight transfer
    handbrakeForce: 40,
    frontBias: 0.65
    // 65/35 front-biased brake distribution preventing rear lockup
  },
  suspension: {
    frontAntiRollBarStiffness: 14,
    // Balanced ARB prevents understeer and keeps car level
    rearAntiRollBarStiffness: 15,
    antiSquatStiffness: 42
  },
  handling: {
    steeringCurve: [
      [0, Math.PI / 5.2],
      // ~34.6° at 0 km/h (agile low-speed turning & hairpins)
      [30, Math.PI / 8],
      // ~22.5° at 30 km/h (sharp low-speed turn-in)
      [60, Math.PI / 12.8],
      // ~14.1° at 60 km/h (controlled medium-speed rally corners)
      [90, Math.PI / 18.5],
      // ~9.7° at 90 km/h (optimal tire slip angle, minimal scrub drag)
      [140, Math.PI / 28],
      // ~6.4° at 140 km/h (stable high-speed sweepers)
      [220, Math.PI / 42]
      // ~4.3° at 220 km/h (rock-solid high-speed tracking)
    ],
    steeringSpeed: 8.5,
    // Crisp, responsive steering input
    assists: {
      yawDamping: 0.12,
      // Stable, progressive drift control preventing tank-slappers
      driftGripMultiplier: 0.68
    }
  },
  aerodynamics: {
    downforceFactor: 15
    // Smooth high-speed stability without crushing suspension
  },
  chassisDynamics: {
    maxRollAngle: 0.085,
    // ~4.9 degrees
    rollStiffness: 1,
    maxPitchDive: 0.055,
    // ~3.1 degrees
    maxPitchSquat: 0.045,
    // ~2.6 degrees
    pitchStiffness: 1,
    naturalFrequency: 10.5,
    dampingRatio: 0.9,
    heaveMultiplier: 0.32
  },
  wheels: [
    {
      // Front-left
      position: [-0.76, -0.2, 1.45],
      radius: 0.35,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 30,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Front-right
      position: [0.76, -0.2, 1.45],
      radius: 0.35,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 30,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Rear-left
      position: [-0.76, -0.2, -1.4],
      radius: 0.35,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    },
    {
      // Rear-right
      position: [0.76, -0.2, -1.4],
      radius: 0.35,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    }
  ]
};

// src/utils/validation/physicsBalanceValidator.ts
function isFiniteNumber(val) {
  return typeof val === "number" && Number.isFinite(val);
}
function validateDrivingModelBalance(balance) {
  const errors = [];
  if (!balance || typeof balance !== "object") {
    return { valid: false, errors: ["DrivingModelBalance must be a valid non-null object."] };
  }
  const hb = balance.handbrake;
  if (!hb) {
    errors.push("DrivingModelBalance.handbrake section is missing.");
  } else {
    if (!isFiniteNumber(hb.minLockupBrakeForce) || hb.minLockupBrakeForce <= 0) {
      errors.push(`handbrake.minLockupBrakeForce must be a positive finite number (got: ${hb.minLockupBrakeForce}).`);
    }
    if (!isFiniteNumber(hb.rearLockupImpulseMultiplier) || hb.rearLockupImpulseMultiplier <= 0) {
      errors.push(`handbrake.rearLockupImpulseMultiplier must be > 0 (got: ${hb.rearLockupImpulseMultiplier}).`);
    }
    if (!isFiniteNumber(hb.frontSteerYieldMultiplier) || hb.frontSteerYieldMultiplier <= 0 || hb.frontSteerYieldMultiplier > 2) {
      errors.push(`handbrake.frontSteerYieldMultiplier must be between (0, 2.0] (got: ${hb.frontSteerYieldMultiplier}).`);
    }
    if (typeof hb.disableAwdPropulsion !== "boolean") {
      errors.push("handbrake.disableAwdPropulsion must be a boolean.");
    }
    if (!isFiniteNumber(hb.rollDampingBoost) || hb.rollDampingBoost < 0) {
      errors.push(`handbrake.rollDampingBoost must be >= 0 (got: ${hb.rollDampingBoost}).`);
    }
    if (!isFiniteNumber(hb.maxYawRateCeiling) || hb.maxYawRateCeiling <= 0) {
      errors.push(`handbrake.maxYawRateCeiling must be > 0 (got: ${hb.maxYawRateCeiling}).`);
    }
    if (!isFiniteNumber(hb.yawExcessDampingGain) || hb.yawExcessDampingGain < 0) {
      errors.push(`handbrake.yawExcessDampingGain must be >= 0 (got: ${hb.yawExcessDampingGain}).`);
    }
  }
  const susp = balance.suspension;
  if (!susp) {
    errors.push("DrivingModelBalance.suspension section is missing.");
  } else {
    if (!isFiniteNumber(susp.antiRollBarMassScale) || susp.antiRollBarMassScale < 0) {
      errors.push(`suspension.antiRollBarMassScale must be >= 0 (got: ${susp.antiRollBarMassScale}).`);
    }
    if (!isFiniteNumber(susp.antiSquatMassScale) || susp.antiSquatMassScale < 0) {
      errors.push(`suspension.antiSquatMassScale must be >= 0 (got: ${susp.antiSquatMassScale}).`);
    }
    if (!isFiniteNumber(susp.pitchDampingMassScale) || susp.pitchDampingMassScale < 0) {
      errors.push(`suspension.pitchDampingMassScale must be >= 0 (got: ${susp.pitchDampingMassScale}).`);
    }
    if (!isFiniteNumber(susp.maxRestoringPitchTorqueG) || susp.maxRestoringPitchTorqueG <= 0) {
      errors.push(`suspension.maxRestoringPitchTorqueG must be > 0 (got: ${susp.maxRestoringPitchTorqueG}).`);
    }
    if (!isFiniteNumber(susp.antiWheeliePitchMultiplier) || susp.antiWheeliePitchMultiplier < 0) {
      errors.push(`suspension.antiWheeliePitchMultiplier must be >= 0 (got: ${susp.antiWheeliePitchMultiplier}).`);
    }
  }
  const dt = balance.drivetrain;
  if (!dt) {
    errors.push("DrivingModelBalance.drivetrain section is missing.");
  } else {
    if (!isFiniteNumber(dt.launchRampEndSpeedMps) || dt.launchRampEndSpeedMps <= 0) {
      errors.push(`drivetrain.launchRampEndSpeedMps must be > 0 (got: ${dt.launchRampEndSpeedMps}).`);
    }
    if (!isFiniteNumber(dt.launchRampBaseFraction) || dt.launchRampBaseFraction <= 0 || dt.launchRampBaseFraction > 1) {
      errors.push(`drivetrain.launchRampBaseFraction must be between (0, 1.0] (got: ${dt.launchRampBaseFraction}).`);
    }
    if (!isFiniteNumber(dt.gear2TorquePunch) || dt.gear2TorquePunch <= 0) {
      errors.push(`drivetrain.gear2TorquePunch must be > 0 (got: ${dt.gear2TorquePunch}).`);
    }
    if (!isFiniteNumber(dt.driftBoostSteerWeight) || dt.driftBoostSteerWeight < 0) {
      errors.push(`drivetrain.driftBoostSteerWeight must be >= 0 (got: ${dt.driftBoostSteerWeight}).`);
    }
    if (!isFiniteNumber(dt.driftBoostSlipWeight) || dt.driftBoostSlipWeight < 0) {
      errors.push(`drivetrain.driftBoostSlipWeight must be >= 0 (got: ${dt.driftBoostSlipWeight}).`);
    }
    if (!isFiniteNumber(dt.frontUnweightedDampingThreshold) || dt.frontUnweightedDampingThreshold <= 0) {
      errors.push(`drivetrain.frontUnweightedDampingThreshold must be > 0 (got: ${dt.frontUnweightedDampingThreshold}).`);
    }
    if (!isFiniteNumber(dt.driftPropulsionMultiplier) || dt.driftPropulsionMultiplier <= 0) {
      errors.push(`drivetrain.driftPropulsionMultiplier must be > 0 (got: ${dt.driftPropulsionMultiplier}).`);
    }
    if (!isFiniteNumber(dt.driftSteeredPullRatio) || dt.driftSteeredPullRatio < 0 || dt.driftSteeredPullRatio > 1) {
      errors.push(`drivetrain.driftSteeredPullRatio must be between [0, 1.0] (got: ${dt.driftSteeredPullRatio}).`);
    }
    if (!isFiniteNumber(dt.driftTargetSpeedKmh) || dt.driftTargetSpeedKmh < 30 || dt.driftTargetSpeedKmh > 180) {
      errors.push(`drivetrain.driftTargetSpeedKmh must be between [30, 180] (got: ${dt.driftTargetSpeedKmh}).`);
    }
    if (!isFiniteNumber(dt.dccdMinFrontBias) || dt.dccdMinFrontBias < 0.1 || dt.dccdMinFrontBias > 0.9) {
      errors.push(`drivetrain.dccdMinFrontBias must be between [0.10, 0.90] (got: ${dt.dccdMinFrontBias}).`);
    }
    if (!isFiniteNumber(dt.dccdDriftFrontBias) || dt.dccdDriftFrontBias < 0.1 || dt.dccdDriftFrontBias > 0.9) {
      errors.push(`drivetrain.dccdDriftFrontBias must be between [0.10, 0.90] (got: ${dt.dccdDriftFrontBias}).`);
    }
    if (!isFiniteNumber(dt.dccdIntensityDecayRate) || dt.dccdIntensityDecayRate <= 0) {
      errors.push(`drivetrain.dccdIntensityDecayRate must be > 0 (got: ${dt.dccdIntensityDecayRate}).`);
    }
    if (!isFiniteNumber(dt.rearSpoolLockRatio) || dt.rearSpoolLockRatio < 0 || dt.rearSpoolLockRatio > 1) {
      errors.push(`drivetrain.rearSpoolLockRatio must be between [0, 1.0] (got: ${dt.rearSpoolLockRatio}).`);
    }
    if (dt.driveForceScale !== void 0 && (!isFiniteNumber(dt.driveForceScale) || dt.driveForceScale <= 0 || dt.driveForceScale > 2)) {
      errors.push(`drivetrain.driveForceScale must be between (0, 2.0] (got: ${dt.driveForceScale}).`);
    }
    if (dt.turboSpoolRate !== void 0 && (!isFiniteNumber(dt.turboSpoolRate) || dt.turboSpoolRate <= 0)) {
      errors.push(`drivetrain.turboSpoolRate must be > 0 (got: ${dt.turboSpoolRate}).`);
    }
    if (dt.offBoostTorqueFloor !== void 0 && (!isFiniteNumber(dt.offBoostTorqueFloor) || dt.offBoostTorqueFloor <= 0 || dt.offBoostTorqueFloor > 1)) {
      errors.push(`drivetrain.offBoostTorqueFloor must be between (0, 1.0] (got: ${dt.offBoostTorqueFloor}).`);
    }
    if (dt.aeroDragScale !== void 0 && (!isFiniteNumber(dt.aeroDragScale) || dt.aeroDragScale < 0)) {
      errors.push(`drivetrain.aeroDragScale must be >= 0 (got: ${dt.aeroDragScale}).`);
    }
    if (dt.reverseGearRatio !== void 0 && (!isFiniteNumber(dt.reverseGearRatio) || dt.reverseGearRatio < 1 || dt.reverseGearRatio > 4)) {
      errors.push(`drivetrain.reverseGearRatio must be between [1.0, 4.0] (got: ${dt.reverseGearRatio}).`);
    }
    if (dt.reverseLaunchRampFraction !== void 0 && (!isFiniteNumber(dt.reverseLaunchRampFraction) || dt.reverseLaunchRampFraction <= 0 || dt.reverseLaunchRampFraction > 1)) {
      errors.push(`drivetrain.reverseLaunchRampFraction must be between (0, 1.0] (got: ${dt.reverseLaunchRampFraction}).`);
    }
  }
  const ast = balance.assists;
  if (!ast) {
    errors.push("DrivingModelBalance.assists section is missing.");
  } else {
    if (!isFiniteNumber(ast.turnInTorqueGain) || ast.turnInTorqueGain < 0) {
      errors.push(`assists.turnInTorqueGain must be >= 0 (got: ${ast.turnInTorqueGain}).`);
    }
    if (!isFiniteNumber(ast.countersteerDampingBase) || ast.countersteerDampingBase < 0) {
      errors.push(`assists.countersteerDampingBase must be >= 0 (got: ${ast.countersteerDampingBase}).`);
    }
    if (!isFiniteNumber(ast.rollDampingNormal) || ast.rollDampingNormal < 0) {
      errors.push(`assists.rollDampingNormal must be >= 0 (got: ${ast.rollDampingNormal}).`);
    }
    if (!isFiniteNumber(ast.steerAssistDeadzone) || ast.steerAssistDeadzone < 0 || ast.steerAssistDeadzone > 0.2) {
      errors.push(`assists.steerAssistDeadzone must be between [0, 0.2] (got: ${ast.steerAssistDeadzone}).`);
    }
    if (!isFiniteNumber(ast.pitchDampingThrottleUp) || ast.pitchDampingThrottleUp < 0) {
      errors.push(`assists.pitchDampingThrottleUp must be >= 0 (got: ${ast.pitchDampingThrottleUp}).`);
    }
    if (!isFiniteNumber(ast.pitchDampingNormal) || ast.pitchDampingNormal < 0) {
      errors.push(`assists.pitchDampingNormal must be >= 0 (got: ${ast.pitchDampingNormal}).`);
    }
    if (!isFiniteNumber(ast.virtualCasterAuthority) || ast.virtualCasterAuthority < 0 || ast.virtualCasterAuthority > 1) {
      errors.push(`assists.virtualCasterAuthority must be between [0, 1.0] (got: ${ast.virtualCasterAuthority}).`);
    }
    if (!isFiniteNumber(ast.virtualCasterMinSlipAngle) || ast.virtualCasterMinSlipAngle <= 0 || ast.virtualCasterMinSlipAngle > Math.PI / 4) {
      errors.push(`assists.virtualCasterMinSlipAngle must be between (0, PI/4] (got: ${ast.virtualCasterMinSlipAngle}).`);
    }
    if (!isFiniteNumber(ast.flickAttenuationGain) || ast.flickAttenuationGain < 0 || ast.flickAttenuationGain > 1) {
      errors.push(`assists.flickAttenuationGain must be between [0, 1.0] (got: ${ast.flickAttenuationGain}).`);
    }
    if (!isFiniteNumber(ast.autoCounterSteerBias) || ast.autoCounterSteerBias < 0 || ast.autoCounterSteerBias > 1) {
      errors.push(`assists.autoCounterSteerBias must be between [0, 1.0] (got: ${ast.autoCounterSteerBias}).`);
    }
  }
  const tr = balance.tires;
  if (!tr) {
    errors.push("DrivingModelBalance.tires section is missing.");
  } else {
    if (!isFiniteNumber(tr.minPowerSlideSlipAngle) || tr.minPowerSlideSlipAngle <= 0 || tr.minPowerSlideSlipAngle > Math.PI / 2) {
      errors.push(`tires.minPowerSlideSlipAngle must be between (0, PI/2] (got: ${tr.minPowerSlideSlipAngle}).`);
    }
    if (!isFiniteNumber(tr.wheelspinFrictionDropFront) || tr.wheelspinFrictionDropFront < 0 || tr.wheelspinFrictionDropFront >= 1) {
      errors.push(`tires.wheelspinFrictionDropFront must be between [0, 1.0) (got: ${tr.wheelspinFrictionDropFront}).`);
    }
    if (!isFiniteNumber(tr.wheelspinFrictionDropRear) || tr.wheelspinFrictionDropRear < 0 || tr.wheelspinFrictionDropRear >= 1) {
      errors.push(`tires.wheelspinFrictionDropRear must be between [0, 1.0) (got: ${tr.wheelspinFrictionDropRear}).`);
    }
    if (!isFiniteNumber(tr.looseSurfaceFrontWeight) || tr.looseSurfaceFrontWeight < 0) {
      errors.push(`tires.looseSurfaceFrontWeight must be >= 0 (got: ${tr.looseSurfaceFrontWeight}).`);
    }
    if (!isFiniteNumber(tr.looseSurfaceRearWeight) || tr.looseSurfaceRearWeight < 0) {
      errors.push(`tires.looseSurfaceRearWeight must be >= 0 (got: ${tr.looseSurfaceRearWeight}).`);
    }
    if (!isFiniteNumber(tr.looseSurfaceGripFloor) || tr.looseSurfaceGripFloor <= 0 || tr.looseSurfaceGripFloor > 1) {
      errors.push(`tires.looseSurfaceGripFloor must be between (0, 1.0] (got: ${tr.looseSurfaceGripFloor}).`);
    }
    if (!isFiniteNumber(tr.looseSurfaceShearScale) || tr.looseSurfaceShearScale < 0 || tr.looseSurfaceShearScale > 1) {
      errors.push(`tires.looseSurfaceShearScale must be between [0, 1.0] (got: ${tr.looseSurfaceShearScale}).`);
    }
    if (!isFiniteNumber(tr.loadSensitivityFactor) || tr.loadSensitivityFactor < 0 || tr.loadSensitivityFactor > 0.5) {
      errors.push(`tires.loadSensitivityFactor must be between [0, 0.50] (got: ${tr.loadSensitivityFactor}).`);
    }
    if (!isFiniteNumber(tr.frictionEllipseCoupling) || tr.frictionEllipseCoupling < 0 || tr.frictionEllipseCoupling > 1) {
      errors.push(`tires.frictionEllipseCoupling must be between [0, 1.0] (got: ${tr.frictionEllipseCoupling}).`);
    }
    if (!isFiniteNumber(tr.rearOversteerLateralBias) || tr.rearOversteerLateralBias <= 0 || tr.rearOversteerLateralBias > 1.5) {
      errors.push(`tires.rearOversteerLateralBias must be between (0, 1.5] (got: ${tr.rearOversteerLateralBias}).`);
    }
    if (!isFiniteNumber(tr.lowSpeedViscousBlend) || tr.lowSpeedViscousBlend <= 0 || tr.lowSpeedViscousBlend > 10) {
      errors.push(`tires.lowSpeedViscousBlend must be between (0, 10.0] (got: ${tr.lowSpeedViscousBlend}).`);
    }
  }
  return {
    valid: errors.length === 0,
    errors
  };
}

// src/config/physicsBalance.ts
var DRIVING_MODEL_BALANCE = {
  handbrake: {
    minLockupBrakeForce: 160,
    rearLockupImpulseMultiplier: 4,
    frontSteerYieldMultiplier: 0.88,
    disableAwdPropulsion: true,
    rollDampingBoost: 2.2,
    maxYawRateCeiling: 2.4,
    yawExcessDampingGain: 1.5
  },
  suspension: {
    antiRollBarMassScale: 0.25,
    antiSquatMassScale: 0.42,
    pitchDampingMassScale: 7.5,
    maxRestoringPitchTorqueG: 3.8,
    antiWheeliePitchMultiplier: 12
  },
  drivetrain: {
    launchRampEndSpeedMps: 3.5,
    launchRampBaseFraction: 0.7,
    gear2TorquePunch: 1.18,
    driftBoostSteerWeight: 0.35,
    driftBoostSlipWeight: 1.65,
    frontUnweightedDampingThreshold: 0.045,
    driftPropulsionMultiplier: 1.85,
    driftSteeredPullRatio: 0,
    driftTargetSpeedKmh: 75,
    dccdMinFrontBias: 0.35,
    dccdDriftFrontBias: 0.38,
    dccdIntensityDecayRate: 4,
    rearSpoolLockRatio: 0.92,
    driveForceScale: 1.2,
    reverseGearRatio: 2.35,
    reverseLaunchRampFraction: 0.65,
    turboSpoolRate: 3.5,
    offBoostTorqueFloor: 0.6,
    aeroDragScale: 1
  },
  assists: {
    turnInTorqueGain: 0.22,
    countersteerDampingBase: 0.85,
    rollDampingNormal: 0.8,
    steerAssistDeadzone: 0.02,
    pitchDampingThrottleUp: 5.5,
    pitchDampingNormal: 3,
    virtualCasterAuthority: 0.35,
    virtualCasterMinSlipAngle: 0.05,
    flickAttenuationGain: 0.25,
    autoCounterSteerBias: 0.38
  },
  tires: {
    minPowerSlideSlipAngle: 0.25,
    wheelspinFrictionDropFront: 0.03,
    wheelspinFrictionDropRear: 0.05,
    looseSurfaceFrontWeight: 0.56,
    looseSurfaceRearWeight: 0.6,
    looseSurfaceGripFloor: 0.8,
    looseSurfaceShearScale: 0.25,
    loadSensitivityFactor: 0.12,
    frictionEllipseCoupling: 0.85,
    rearOversteerLateralBias: 0.88,
    lowSpeedViscousBlend: 1.2
  }
};
var _balanceCache = /* @__PURE__ */ new WeakMap();
function resolveVehicleBalance(config) {
  if (!config || !config.balanceOverrides) {
    return DRIVING_MODEL_BALANCE;
  }
  const cached = _balanceCache.get(config);
  if (cached) {
    return cached;
  }
  const overrides = config.balanceOverrides;
  const resolved = {
    handbrake: {
      ...DRIVING_MODEL_BALANCE.handbrake,
      ...overrides.handbrake ?? {}
    },
    suspension: {
      ...DRIVING_MODEL_BALANCE.suspension,
      ...overrides.suspension ?? {}
    },
    drivetrain: {
      ...DRIVING_MODEL_BALANCE.drivetrain,
      ...overrides.drivetrain ?? {}
    },
    assists: {
      ...DRIVING_MODEL_BALANCE.assists,
      ...overrides.assists ?? {}
    },
    tires: {
      ...DRIVING_MODEL_BALANCE.tires,
      ...overrides.tires ?? {}
    }
  };
  const validation = validateDrivingModelBalance(resolved);
  if (!validation.valid) {
    console.warn(
      `[resolveVehicleBalance] Invalid balance overrides detected: ${validation.errors.join("; ")}. Falling back to DRIVING_MODEL_BALANCE.`
    );
    _balanceCache.set(config, DRIVING_MODEL_BALANCE);
    return DRIVING_MODEL_BALANCE;
  }
  _balanceCache.set(config, resolved);
  return resolved;
}

// src/config/surfaceRegistry.ts
var SURFACE_REGISTRY = {
  tarmac: {
    id: "tarmac",
    name: "Asphalt / Tarmac",
    tireModel: {
      front: { baseGrip: 2.1, peakSlipAngle: Math.PI / 7.5, slideGrip: 1.25 },
      rear: { baseGrip: 1.95, peakSlipAngle: Math.PI / 8, slideGrip: 1.1 }
    },
    particles: {
      color: "#e5e7eb",
      scale: 1.15,
      lifetime: 0.6,
      emitRateMultiplier: 1.2
    },
    audio: {
      soundType: "asphalt",
      basePitch: 1.1,
      volumeMultiplier: 0.75
    },
    skidMarkOpacity: 0.9,
    rollingResistance: 2e-3,
    looseSurfaceTractionLoss: 0,
    sideFrictionStiffness: 1.05
  },
  mud: {
    id: "mud",
    name: "Mud / Track Dirt",
    tireModel: {
      front: { baseGrip: 1.42, peakSlipAngle: Math.PI / 5.6, slideGrip: 0.85 },
      rear: { baseGrip: 1.32, peakSlipAngle: Math.PI / 6, slideGrip: 0.78 }
    },
    particles: {
      color: "#8b6f4e",
      scale: 1.5,
      lifetime: 0.75,
      emitRateMultiplier: 1.5
    },
    audio: {
      soundType: "mud",
      basePitch: 0.85,
      volumeMultiplier: 1.2
    },
    skidMarkOpacity: 0.7,
    rollingResistance: 7e-3,
    looseSurfaceTractionLoss: 0.08,
    sideFrictionStiffness: 0.52
  },
  grass: {
    id: "grass",
    name: "Grass / Meadow",
    tireModel: {
      front: { baseGrip: 1.35, peakSlipAngle: Math.PI / 6, slideGrip: 0.8 },
      rear: { baseGrip: 1.25, peakSlipAngle: Math.PI / 6.4, slideGrip: 0.74 }
    },
    particles: {
      color: "#856a4b",
      scale: 1.1,
      lifetime: 0.55,
      emitRateMultiplier: 1
    },
    audio: {
      soundType: "grass",
      basePitch: 0.95,
      volumeMultiplier: 1
    },
    skidMarkOpacity: 0.4,
    rollingResistance: 8e-3,
    looseSurfaceTractionLoss: 0.08,
    sideFrictionStiffness: 0.62
  },
  sand: {
    id: "sand",
    name: "Beach Sand / Dunes",
    tireModel: {
      front: { baseGrip: 1.15, peakSlipAngle: Math.PI / 5.5, slideGrip: 0.72 },
      rear: { baseGrip: 1.05, peakSlipAngle: Math.PI / 5.8, slideGrip: 0.65 }
    },
    particles: {
      color: "#d4b483",
      scale: 1.7,
      lifetime: 0.9,
      emitRateMultiplier: 1.8
    },
    audio: {
      soundType: "sand",
      basePitch: 0.8,
      volumeMultiplier: 1.3
    },
    skidMarkOpacity: 0.5,
    rollingResistance: 9e-3,
    looseSurfaceTractionLoss: 0.18,
    sideFrictionStiffness: 0.48
  },
  snow: {
    id: "snow",
    name: "Snow / Ice",
    tireModel: {
      front: { baseGrip: 0.98, peakSlipAngle: Math.PI / 5.2, slideGrip: 0.58 },
      rear: { baseGrip: 0.9, peakSlipAngle: Math.PI / 5.5, slideGrip: 0.52 }
    },
    particles: {
      color: "#f0f9ff",
      scale: 1.3,
      lifetime: 0.65,
      emitRateMultiplier: 1.3
    },
    audio: {
      soundType: "gravel",
      basePitch: 1.2,
      volumeMultiplier: 0.9
    },
    skidMarkOpacity: 0.3,
    rollingResistance: 5e-3,
    looseSurfaceTractionLoss: 0.06,
    sideFrictionStiffness: 0.4
  },
  gravel: {
    id: "gravel",
    name: "Loose Gravel",
    tireModel: {
      front: { baseGrip: 1.55, peakSlipAngle: Math.PI / 5.4, slideGrip: 0.9 },
      rear: { baseGrip: 1.45, peakSlipAngle: Math.PI / 5.8, slideGrip: 0.82 }
    },
    particles: {
      color: "#a8a29e",
      scale: 1.4,
      lifetime: 0.7,
      emitRateMultiplier: 1.4
    },
    audio: {
      soundType: "gravel",
      basePitch: 1.05,
      volumeMultiplier: 1.1
    },
    skidMarkOpacity: 0.6,
    rollingResistance: 4e-3,
    looseSurfaceTractionLoss: 0.05,
    sideFrictionStiffness: 0.48
  }
};
function getSurfaceDefinition(surface) {
  return SURFACE_REGISTRY[surface] ?? SURFACE_REGISTRY.grass;
}

// src/config/tireRegistry.ts
var TIRE_REGISTRY = {
  asphalt: {
    id: "asphalt",
    name: "Asphalt / Tarmac",
    label: "Asphalt",
    description: "Optimal grip and precision on dry tarmac. Substantial traction loss on loose dirt, gravel, and snow.",
    badge: "TARMAC SPEC",
    icon: "\u{1F6E3}\uFE0F",
    color: "#EF4444",
    badgeBg: "rgba(239, 68, 68, 0.18)",
    badgeBorder: "rgba(239, 68, 68, 0.45)",
    surfaceGripMultipliers: {
      tarmac: 1,
      gravel: 0.75,
      mud: 0.72,
      sand: 0.75,
      snow: 0.52,
      grass: 0.75
    },
    looseTractionLossMultiplier: 1.35,
    rollingResistanceMultiplier: 0.95
  },
  gravel: {
    id: "gravel",
    name: "Gravel / Dirt",
    label: "Gravel",
    description: "Aggressive open-block tread biting into loose gravel, sand, and mud. Superb slide control.",
    badge: "GRAVEL SPEC",
    icon: "\u{1FAA8}",
    color: "#F59E0B",
    badgeBg: "rgba(245, 158, 11, 0.18)",
    badgeBorder: "rgba(245, 158, 11, 0.45)",
    surfaceGripMultipliers: {
      tarmac: 0.85,
      gravel: 1.25,
      mud: 1.22,
      sand: 1.2,
      snow: 0.82,
      grass: 1.08
    },
    looseTractionLossMultiplier: 0.35,
    rollingResistanceMultiplier: 1.05
  },
  snow: {
    id: "snow",
    name: "Snow / Winter",
    label: "Snow",
    description: "High-density sipes and soft rubber compound delivering maximum bite on snow and ice surfaces.",
    badge: "SNOW SPEC",
    icon: "\u2744\uFE0F",
    color: "#38BDF8",
    badgeBg: "rgba(56, 189, 248, 0.18)",
    badgeBorder: "rgba(56, 189, 248, 0.45)",
    surfaceGripMultipliers: {
      tarmac: 0.76,
      gravel: 0.9,
      mud: 0.92,
      sand: 0.85,
      snow: 1.4,
      grass: 0.9
    },
    looseTractionLossMultiplier: 0.35,
    rollingResistanceMultiplier: 1.12
  }
};
var DEFAULT_TIRE_TYPE = "asphalt";
function getTireDefinition(type) {
  return TIRE_REGISTRY[type] ?? TIRE_REGISTRY[DEFAULT_TIRE_TYPE];
}

// src/utils/physics/vehiclePipeline.ts
import { Vector3 } from "three";
var _dragImpulse = new Vector3();
function calculateGroundContact(controller, wheelCount) {
  let groundedCount = 0;
  for (let i = 0; i < wheelCount; i++) {
    if (controller.wheelIsInContact ? controller.wheelIsInContact(i) : true) {
      groundedCount++;
    }
  }
  const groundedRatio = wheelCount > 0 ? groundedCount / wheelCount : 0;
  return {
    groundedCount,
    groundedRatio,
    isAirborne: groundedCount === 0
  };
}
function updateRolloverDetection(upVectorY, speedKmh, currentTimer, dt, wasRolledOver) {
  const isUpsideDown = upVectorY < 0.15 && speedKmh < 24;
  if (isUpsideDown) {
    const newTimer = currentTimer + dt;
    if (newTimer >= 0.55) {
      return {
        isRolledOver: true,
        newTimer,
        stateChanged: !wasRolledOver
      };
    }
    return {
      isRolledOver: wasRolledOver,
      newTimer,
      stateChanged: false
    };
  }
  if (upVectorY >= 0.35) {
    return {
      isRolledOver: false,
      newTimer: 0,
      stateChanged: wasRolledOver
    };
  }
  return {
    isRolledOver: wasRolledOver,
    newTimer: currentTimer,
    stateChanged: false
  };
}
function calculateRollingResistanceImpulse(surfaceDef, bodyMass, forwardVector, forwardSpeed, groundedRatio, slipAngle, throttle, dt) {
  if (groundedRatio <= 0 || Math.abs(forwardSpeed) <= 0.1) {
    return null;
  }
  const isDriftingUnderPower = Math.abs(slipAngle) > 0.18 && throttle > 0.15;
  const driftDragReduction = isDriftingUnderPower ? 0.05 : 1;
  const rollingResistance = (surfaceDef.rollingResistance ?? 5e-3) * driftDragReduction;
  const dragImpulseMagnitude = rollingResistance * bodyMass * 9.81 * groundedRatio * dt;
  const clampedDrag = Math.min(dragImpulseMagnitude, Math.abs(forwardSpeed) * bodyMass);
  _dragImpulse.copy(forwardVector).multiplyScalar(-Math.sign(forwardSpeed) * clampedDrag);
  if (Number.isFinite(_dragImpulse.x) && Number.isFinite(_dragImpulse.y) && Number.isFinite(_dragImpulse.z)) {
    return _dragImpulse;
  }
  return null;
}

// src/utils/physics/powertrain.ts
var IDLE_RPM = 1e3;
var MAX_RPM = 8e3;
var REV_LIMITER_THRESHOLD = 7650;
var GEAR_SPEED_BANDS = [
  { minSpeed: 0, maxSpeed: 0, minRpm: IDLE_RPM, maxRpm: IDLE_RPM },
  // 0: Neutral
  { minSpeed: 0, maxSpeed: 40, minRpm: IDLE_RPM, maxRpm: 7500 },
  // 1st gear
  { minSpeed: 25, maxSpeed: 85, minRpm: 3400, maxRpm: 7500 },
  // 2nd gear
  { minSpeed: 55, maxSpeed: 130, minRpm: 4e3, maxRpm: 7600 },
  // 3rd gear
  { minSpeed: 95, maxSpeed: 180, minRpm: 4600, maxRpm: 7600 },
  // 4th gear
  { minSpeed: 145, maxSpeed: 240, minRpm: 5e3, maxRpm: 7800 }
  // 5th gear
];
function handleManualGearShift(currentGear, input, isAirborne = false) {
  if (isAirborne) return currentGear;
  let gear = currentGear;
  if (input.gearUp && !input.gearDown) {
    if (gear < 5) {
      gear++;
    }
  } else if (input.gearDown && !input.gearUp) {
    if (gear > -1) {
      gear--;
    }
  }
  return gear;
}
function updateGearbox(speedKmh, forwardSpeed, input, currentGear, isAirborne = false, options) {
  if (isAirborne) {
    return currentGear;
  }
  let newGear = currentGear;
  const isUphill = (options?.inclineSine ?? 0) > 0.05;
  const throttleIntent = input.throttle > 0.05 && input.throttle > input.brake;
  const isStuntIntent = Boolean(input.handbrake) || input.steering !== void 0 && Math.abs(input.steering) > 0.65;
  if (currentGear === -1) {
    if (throttleIntent) {
      if (forwardSpeed >= -REVERSE_TRANSITION_SPEED || isUphill || isStuntIntent) {
        newGear = 1;
      } else {
        newGear = -1;
      }
    } else if (input.brake > 0 || forwardSpeed < -REVERSE_TRANSITION_SPEED) {
      newGear = -1;
    } else if (speedKmh < 1 && input.throttle === 0 && input.brake === 0) {
      newGear = 1;
    }
  } else if (input.brake > 0 && forwardSpeed < BRAKE_SPEED_THRESHOLD && input.brake > input.throttle) {
    newGear = isUphill && forwardSpeed >= -0.1 ? 1 : -1;
  } else if (speedKmh < 1 && input.throttle === 0 && input.brake === 0) {
    newGear = 1;
  } else {
    if (newGear < 1) newGear = 1;
    const absSlip = options?.slipAngle !== void 0 ? Math.abs(options.slipAngle) : 0;
    const isDrifting = absSlip > 0.18 || Boolean(input.handbrake);
    const effectiveSpeed = speedKmh;
    if (newGear > 1) {
      let kickdownMargin = 0;
      if (isDrifting) {
        kickdownMargin = newGear > 2 ? 24 : -12;
      } else if (input.throttle > 0.65 || input.steering && Math.abs(input.steering) > 0.4) {
        kickdownMargin = 12;
      }
      const maxDownshiftSpeed = SHIFT_UP_SPEEDS[newGear - 1] - 3.5;
      const downshiftThreshold = Math.min(maxDownshiftSpeed, SHIFT_DOWN_SPEEDS[newGear] + kickdownMargin);
      if (effectiveSpeed < downshiftThreshold) {
        newGear--;
      }
    }
    if (newGear < 5 && newGear === currentGear) {
      const upshiftThreshold = isDrifting ? newGear === 1 ? SHIFT_UP_SPEEDS[1] : SHIFT_UP_SPEEDS[newGear] + 15 : SHIFT_UP_SPEEDS[newGear];
      if (effectiveSpeed > upshiftThreshold) {
        newGear++;
      }
    }
  }
  return newGear;
}
function calculateRPM(speedKmh, currentGear, input, options) {
  const safeSpeed = Number.isFinite(speedKmh) ? Math.max(0, speedKmh) : 0;
  const throttle = Number.isFinite(input.throttle) ? Math.max(0, Math.min(1, input.throttle)) : 0;
  const brake = Number.isFinite(input.brake) ? Math.max(0, Math.min(1, input.brake)) : 0;
  let grounded = 1;
  if (options?.isAirborne !== void 0) {
    grounded = options.isAirborne ? 0 : options.groundedRatio ?? 1;
  } else if (options?.groundedRatio !== void 0) {
    grounded = Math.max(0, Math.min(1, options.groundedRatio));
  }
  let targetRpmGround = IDLE_RPM;
  if (currentGear === -1) {
    const revInput = Math.max(throttle, brake);
    targetRpmGround = IDLE_RPM + Math.min(safeSpeed, 40) / 40 * 4e3;
    if (revInput > 0) {
      targetRpmGround += revInput * 2500 * (1 - Math.min(1, safeSpeed / 25));
    }
  } else if (currentGear >= 1 && currentGear <= 5) {
    const band = GEAR_SPEED_BANDS[currentGear];
    let mechanicalRpm = IDLE_RPM;
    const maxSpeedForGear = currentGear > 0 && currentGear < GEAR_MAX_SPEEDS.length ? GEAR_MAX_SPEEDS[currentGear] : band.maxSpeed;
    if (safeSpeed >= band.minSpeed) {
      const range = Math.max(1, maxSpeedForGear - band.minSpeed);
      const ratio = Math.min(1, (safeSpeed - band.minSpeed) / range);
      mechanicalRpm = band.minRpm + ratio * (MAX_RPM - band.minRpm);
    } else {
      const ratio = band.minSpeed > 0 ? safeSpeed / band.minSpeed : 0;
      mechanicalRpm = IDLE_RPM + ratio * (band.minRpm - IDLE_RPM);
    }
    if (throttle > 0) {
      const powerbandFloor = IDLE_RPM + throttle * 4800;
      const steerFactor = Math.abs(options?.steering ?? input.steering ?? 0);
      const slipAngle = Math.abs(options?.slipAngle ?? 0);
      const slipRatio = Math.min(1, slipAngle / 0.5);
      const surfaceLoss = options?.looseSurfaceTractionLoss ?? 0;
      const wheelspinBoost = throttle * (steerFactor * 1e3 + slipRatio * 1400 + surfaceLoss * 2200);
      const launchBoost = safeSpeed < 10 ? throttle * 2200 * (1 - safeSpeed / 10) : 0;
      const highRpmDriftFloor = throttle > 0.6 && slipAngle > 0.12 ? 6200 + throttle * 1200 : 0;
      targetRpmGround = Math.max(mechanicalRpm, powerbandFloor, highRpmDriftFloor) + wheelspinBoost + launchBoost;
      if (safeSpeed >= maxSpeedForGear * 0.95) {
        const limiterBounce = Math.sin(Date.now() * 0.05) > 0 ? 120 : -180;
        targetRpmGround = Math.min(MAX_RPM, REV_LIMITER_THRESHOLD + limiterBounce);
      }
    } else {
      targetRpmGround = mechanicalRpm;
    }
  } else {
    targetRpmGround = IDLE_RPM + throttle * (MAX_RPM - IDLE_RPM);
  }
  let targetRpmAir = IDLE_RPM;
  if (currentGear === -1) {
    if (brake > 0) {
      targetRpmAir = IDLE_RPM + brake * (MAX_RPM - IDLE_RPM);
    } else {
      targetRpmAir = IDLE_RPM;
    }
  } else {
    if (throttle > 0) {
      targetRpmAir = IDLE_RPM + throttle * (MAX_RPM - IDLE_RPM);
    } else {
      targetRpmAir = IDLE_RPM;
    }
  }
  let blendedTarget = grounded * targetRpmGround + (1 - grounded) * targetRpmAir;
  if (blendedTarget >= REV_LIMITER_THRESHOLD && (throttle > 0.65 || currentGear === -1 && brake > 0.65)) {
    const timeMs = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    const flutter = Math.sin(timeMs * 0.06) * 140;
    blendedTarget += flutter;
  }
  blendedTarget += (Math.random() - 0.5) * 20;
  if (options?.dt !== void 0 && options?.currentRpm !== void 0) {
    const dt = Number.isFinite(options.dt) ? Math.max(0, Math.min(0.1, options.dt)) : 1 / 60;
    const prevRpm = Number.isFinite(options.currentRpm) ? options.currentRpm : IDLE_RPM;
    const safeTarget = Number.isFinite(blendedTarget) ? blendedTarget : IDLE_RPM;
    const isAir = grounded < 0.4;
    const isRevvingUp = safeTarget > prevRpm;
    const rate = isAir ? isRevvingUp ? 22e3 : 7500 : isRevvingUp ? 18e3 : 11e3;
    const maxStep = rate * dt;
    const diff = safeTarget - prevRpm;
    const nextRpm = prevRpm + Math.sign(diff) * Math.min(Math.abs(diff), maxStep);
    const finalRpm = Math.min(MAX_RPM, Math.max(800, nextRpm));
    return Number.isFinite(finalRpm) ? finalRpm : IDLE_RPM;
  }
  const safeClamped = Number.isFinite(blendedTarget) ? blendedTarget : IDLE_RPM;
  return Math.min(MAX_RPM, Math.max(800, safeClamped));
}

// src/utils/physics/drivetrain.ts
import { Vector3 as Vector32 } from "three";
var _thrustImpulse = new Vector32();
function applyDrivetrain(controller, config, input, forwardSpeed, currentGear, slipAngle, speedKmh, powerMultiplier = 1, balance = DRIVING_MODEL_BALANCE.drivetrain, assists, surface, filteredDriftIntensity, dt = 1 / 60, options) {
  const dtBalance = balance;
  const gearRatio = currentGear > 0 && currentGear < GEAR_RATIOS.length ? GEAR_RATIOS[currentGear] : 1;
  const steerAmount = input.steering ? Math.abs(input.steering) : 0;
  const absSlip = slipAngle !== void 0 ? Math.abs(slipAngle) : 0;
  const slipAmount = Math.min(1, absSlip / (Math.PI / 4));
  const effectiveSpeedKmh = speedKmh !== void 0 ? speedKmh : Math.abs(forwardSpeed) * 3.6;
  const isDriftingOrSpinning = absSlip > 0.1;
  const tcsEnabled = assists?.tcsEnabled ?? false;
  let tcsActive = false;
  const rawDriftIntensity = absSlip > 0.15 ? Math.min(1, Math.max(0, (absSlip - 0.15) / 0.3)) : 0;
  const smoothedDriftIntensity = rawDriftIntensity * rawDriftIntensity * (3 - 2 * rawDriftIntensity);
  const decayRate = dtBalance.dccdIntensityDecayRate ?? 4;
  const currentIntensity = filteredDriftIntensity ?? 0;
  const nextDriftIntensity = Math.max(smoothedDriftIntensity, currentIntensity - decayRate * dt);
  let revLimiterGovernor = 1;
  const minGovernorFloor = isDriftingOrSpinning ? 0.85 : 0;
  if (currentGear > 0 && currentGear < GEAR_MAX_SPEEDS.length) {
    const maxSpeedForGear = GEAR_MAX_SPEEDS[currentGear];
    if (effectiveSpeedKmh >= maxSpeedForGear) {
      revLimiterGovernor = minGovernorFloor;
    } else if (effectiveSpeedKmh > maxSpeedForGear * 0.9) {
      const progressiveCut = (maxSpeedForGear - effectiveSpeedKmh) / (maxSpeedForGear * 0.1);
      revLimiterGovernor = Math.max(minGovernorFloor, progressiveCut);
    }
  } else if (currentGear === -1) {
    if (effectiveSpeedKmh >= REVERSE_MAX_SPEED) {
      revLimiterGovernor = 0;
    } else if (effectiveSpeedKmh > REVERSE_MAX_SPEED * 0.88) {
      revLimiterGovernor = Math.max(0, (REVERSE_MAX_SPEED - effectiveSpeedKmh) / (REVERSE_MAX_SPEED * 0.12));
    }
  }
  const isHandbrakeActive = Boolean(input.handbrake);
  const driftPowerBoost = isHandbrakeActive ? 1 : 1 + steerAmount * dtBalance.driftBoostSteerWeight + slipAmount * dtBalance.driftBoostSlipWeight;
  const speedAbs = Math.abs(forwardSpeed);
  const launchRamp = currentGear === 1 && speedAbs < dtBalance.launchRampEndSpeedMps ? dtBalance.launchRampBaseFraction + (1 - dtBalance.launchRampBaseFraction) * (speedAbs / dtBalance.launchRampEndSpeedMps) : 1;
  const revLaunchFraction = dtBalance.reverseLaunchRampFraction ?? 0.65;
  const revLaunchRamp = currentGear === -1 && speedAbs < dtBalance.launchRampEndSpeedMps ? revLaunchFraction + (1 - revLaunchFraction) * (speedAbs / dtBalance.launchRampEndSpeedMps) : 1;
  const gearTorquePunch = currentGear === 2 ? dtBalance.gear2TorquePunch : 1;
  let frontUnweightedRatio = 0;
  if (typeof controller.wheelSuspensionLength === "function" && config.wheels.length >= 2) {
    const fl = controller.wheelSuspensionLength(0);
    const fr = controller.wheelSuspensionLength(1);
    if (fl !== void 0 && fr !== void 0 && fl !== null && fr !== null) {
      const flComp = config.wheels[0].suspensionRestLength - fl;
      const frComp = config.wheels[1].suspensionRestLength - fr;
      const avgFrontComp = (flComp + frComp) * 0.5;
      if (avgFrontComp < dtBalance.frontUnweightedDampingThreshold) {
        frontUnweightedRatio = Math.min(1, Math.max(0, (dtBalance.frontUnweightedDampingThreshold - avgFrontComp) / 0.05));
      }
    }
  }
  const isReverseGear = currentGear === -1;
  const baseFrontBias = isReverseGear ? 0.5 : dtBalance.dccdMinFrontBias ?? 0.35;
  const driftFrontBias = dtBalance.dccdDriftFrontBias ?? 0.48;
  const throttleInput = input.throttle ?? 0;
  const corneringSteerDemand = input.steering ? Math.abs(input.steering) : 0;
  const corneringFrontPull = (driftFrontBias - baseFrontBias) * Math.min(1, corneringSteerDemand * 1.2) * Math.min(1, throttleInput);
  const activeFrontBias = isReverseGear ? 0.5 : Math.min(
    0.52,
    baseFrontBias + corneringFrontPull + (driftFrontBias - baseFrontBias) * (nextDriftIntensity * Math.min(1, throttleInput * 1.2))
  );
  const activeRearBias = 1 - activeFrontBias;
  let frontPoweredCount = 0;
  let rearPoweredCount = 0;
  for (let i = 0; i < config.wheels.length; i++) {
    const w = config.wheels[i];
    if (w.powered) {
      if (w.steerable) frontPoweredCount++;
      else rearPoweredCount++;
    }
  }
  for (let i = 0; i < config.wheels.length; i++) {
    const wheel = config.wheels[i];
    if (wheel.powered) {
      if (isHandbrakeActive && !wheel.steerable) {
        controller.setWheelEngineForce(i, 0);
        continue;
      }
      let engineForce = 0;
      const frontWheelFraction = activeFrontBias / Math.max(1, frontPoweredCount);
      const rearWheelFraction = activeRearBias / Math.max(1, rearPoweredCount);
      const baseTorqueMultiplier = isHandbrakeActive ? wheel.steerable ? 1 / Math.max(1, frontPoweredCount) : 0 : wheel.steerable ? frontWheelFraction : rearWheelFraction;
      const rearSpoolFactor = !wheel.steerable && nextDriftIntensity > 0.1 && throttleInput > 0.1 ? dtBalance.rearSpoolLockRatio ?? 0.85 : 1;
      const torqueMultiplier = wheel.steerable ? baseTorqueMultiplier : baseTorqueMultiplier * (1 - frontUnweightedRatio * 0.7) * rearSpoolFactor;
      let tcsMultiplier = 1;
      if (tcsEnabled && !isHandbrakeActive && input.throttle > 0.2) {
        if (speedAbs < 8 && currentGear === 1) {
          tcsMultiplier = 0.72;
          tcsActive = true;
        } else if (absSlip > 0.12) {
          const isLoose = surface === "snow" || surface === "gravel" || surface === "sand" || surface === "mud";
          const excessSlip = Math.min(1, (absSlip - 0.1) / 0.25);
          if (isLoose) {
            tcsMultiplier = Math.max(0.85, 1 - excessSlip * 0.15);
          } else {
            const tarmacFloor = speedAbs > 12 ? 0.5 : 0.35;
            const cutDepth = 1 - tarmacFloor;
            tcsMultiplier = Math.max(tarmacFloor, 1 - excessSlip * cutDepth);
          }
          tcsActive = tcsMultiplier < 0.98;
        }
      }
      const driveForceScale = dtBalance.driveForceScale ?? 0.48;
      const maxTurboBoost = config.engine.turboBoostMultiplier ?? 1.1;
      const turboTorqueFactor = maxTurboBoost;
      if (currentGear === 0) {
        engineForce = 0;
      } else if (currentGear === -1) {
        const isManual = options?.isManual ?? false;
        const revDrive = isManual ? input.throttle ?? 0 : input.brake > 0 && input.brake >= (input.throttle ?? 0) && forwardSpeed < BRAKE_SPEED_THRESHOLD ? input.brake : 0;
        if (revDrive > 0) {
          const reverseRatio = dtBalance.reverseGearRatio ?? 2.35;
          engineForce = -config.engine.maxForce * driveForceScale * revDrive * reverseRatio * revLaunchRamp * baseTorqueMultiplier * revLimiterGovernor * powerMultiplier;
        }
      } else if (input.throttle > 0) {
        engineForce = config.engine.maxForce * driveForceScale * input.throttle * gearRatio * torqueMultiplier * driftPowerBoost * launchRamp * gearTorquePunch * turboTorqueFactor * revLimiterGovernor * powerMultiplier * tcsMultiplier;
      } else if (input.brake > 0) {
        engineForce = 0;
      }
      const safeEngineForce = Number.isFinite(engineForce) ? engineForce : 0;
      controller.setWheelEngineForce(i, safeEngineForce);
    } else {
      controller.setWheelEngineForce(i, 0);
    }
  }
  return { tcsActive, nextDriftIntensity };
}
function applyAwdDriftPropulsion(body, config, input, forwardVector, speedKmh, slipAngle, groundedRatio, dt, currentGear = 1, _rightVector, _steerAngle = 0, balance = DRIVING_MODEL_BALANCE, _assists) {
  if (input.handbrake && balance.handbrake.disableAwdPropulsion || input.throttle <= 0.05 || groundedRatio <= 0.3 || currentGear === -1) return;
  const absSlip = Math.abs(slipAngle);
  if (absSlip < 0.22) return;
  const dtBalance = balance.drivetrain;
  const targetDriftSpeed = dtBalance.driftTargetSpeedKmh ?? 75;
  const slipFactor = Math.min(1, (absSlip - 0.1) / 0.2);
  let speedGovernor = 1;
  if (speedKmh > targetDriftSpeed) {
    speedGovernor = Math.max(0, 1 - (speedKmh - targetDriftSpeed) / 20);
  }
  const gearRatio = currentGear > 0 && currentGear < GEAR_RATIOS.length ? GEAR_RATIOS[currentGear] : 1;
  const driftPropulsionMultiplier = dtBalance.driftPropulsionMultiplier ?? 1.85;
  const thrustMagnitude = config.engine.maxForce * driftPropulsionMultiplier * gearRatio * input.throttle * slipFactor * speedGovernor * groundedRatio * dt;
  if (Number.isFinite(thrustMagnitude) && thrustMagnitude > 0) {
    const steeredRatio = Math.max(0, Math.min(1, dtBalance.driftSteeredPullRatio ?? 0));
    if (steeredRatio > 0 && _rightVector) {
      const cosS = Math.cos(_steerAngle);
      const sinS = Math.sin(_steerAngle);
      _thrustImpulse.copy(forwardVector).multiplyScalar((1 - steeredRatio) * thrustMagnitude);
      _thrustImpulse.addScaledVector(forwardVector, steeredRatio * thrustMagnitude * cosS);
      _thrustImpulse.addScaledVector(_rightVector, steeredRatio * thrustMagnitude * sinS);
    } else {
      _thrustImpulse.copy(forwardVector).multiplyScalar(thrustMagnitude);
    }
    if (Number.isFinite(_thrustImpulse.x) && Number.isFinite(_thrustImpulse.y) && Number.isFinite(_thrustImpulse.z)) {
      body.applyImpulse(_thrustImpulse, true);
    }
  }
}

// src/utils/math.ts
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// src/utils/physics/tires.ts
function getSurfaceAtPosition(x, y, z, heightmapData, levelData) {
  const levelId = levelData?.id?.toLowerCase() ?? "";
  const isDesert = levelId.includes("desert");
  const isSnow = levelId.includes("sweden") || levelId.includes("snow") || levelId.includes("winter");
  const isGymkhana = levelId.includes("gymkhana");
  if (heightmapData && levelData) {
    const { trackMasks, cols, rows } = heightmapData;
    const mapWidth = levelData.terrainBase.width;
    const mapDepth = levelData.terrainBase.depth;
    const nx = (x + mapWidth / 2) / mapWidth;
    const nz = (z + mapDepth / 2) / mapDepth;
    const col = Math.floor(nx * (cols - 1));
    const row = Math.floor(nz * (rows - 1));
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      const mask = trackMasks[row * cols + col];
      if (mask > 0.35) {
        if (isSnow) return "snow";
        if (isGymkhana) return "tarmac";
        return isDesert ? "gravel" : "mud";
      }
    }
  }
  if (isSnow) {
    return "snow";
  }
  if (isDesert) {
    return "sand";
  }
  if (isGymkhana) {
    if (y >= 6) return "tarmac";
    if (y < SAND_ELEVATION_THRESHOLD) return "sand";
    return "tarmac";
  }
  if (y < SAND_ELEVATION_THRESHOLD) {
    return "sand";
  }
  return "grass";
}
function getInterpolatedSteeringAngle(speedKmh, curve) {
  if (!curve || curve.length === 0) return 0;
  if (speedKmh <= curve[0][0]) return curve[0][1];
  if (speedKmh >= curve[curve.length - 1][0]) return curve[curve.length - 1][1];
  for (let i = 0; i < curve.length - 1; i++) {
    if (speedKmh >= curve[i][0] && speedKmh <= curve[i + 1][0]) {
      const t = (speedKmh - curve[i][0]) / (curve[i + 1][0] - curve[i][0]);
      return curve[i][1] + t * (curve[i + 1][1] - curve[i][1]);
    }
  }
  return curve[0][1];
}
var DRIFT_MAX_STEER_LOCK = Math.PI / 5;
var _gripsBuffer = [0, 0, 0, 0];
function applyTireFrictionAndBrakes(controller, config, input, speedKmh, forwardSpeed, posX, posY, posZ, slipAngle, heightmapData, levelData, balance = DRIVING_MODEL_BALANCE, assists, tireType = DEFAULT_TIRE_TYPE, options) {
  const custom = levelData?.surfaceAt;
  const surface = custom ? custom(posX, posZ) : getSurfaceAtPosition(posX, posY, posZ, heightmapData, levelData);
  const surfaceDef = getSurfaceDefinition(surface);
  const tireModel = surfaceDef.tireModel;
  const tireDef = getTireDefinition(tireType);
  const tireGripMultiplier = tireDef.surfaceGripMultipliers[surface] ?? 1;
  const looseTractionMultiplier = tireDef.looseTractionLossMultiplier ?? 1;
  if (_gripsBuffer.length !== config.wheels.length) {
    _gripsBuffer.length = config.wheels.length;
  }
  const throttle = input.throttle ?? 0;
  const absEnabled = assists?.absEnabled ?? true;
  const tcsEnabled = assists?.tcsEnabled ?? true;
  const espEnabled = assists?.espEnabled ?? true;
  let absActive = false;
  const baseSteerLimit = getInterpolatedSteeringAngle(speedKmh, config.handling.steeringCurve);
  const isCountersteer = Math.abs(slipAngle) > 0.05 && input.steering * slipAngle < -5e-3;
  const driftExpansion = Math.min(1, Math.max(0, (Math.abs(slipAngle) - 0.05) / 0.28));
  const effectiveSteerLimit = isCountersteer ? baseSteerLimit + (DRIFT_MAX_STEER_LOCK - baseSteerLimit) * driftExpansion : baseSteerLimit;
  const rawSteerAngle = input.steering * effectiveSteerLimit;
  const assistsBalance = balance.assists;
  const isEspEnabled = assists?.espEnabled ?? true;
  let steerAngle = rawSteerAngle;
  if (Math.abs(input.steering) < 1e-3) {
    steerAngle = 0;
  } else if (isEspEnabled && forwardSpeed > 2 && isCountersteer && assistsBalance.virtualCasterAuthority > 0) {
    const slideIntensity = Math.min(1, (Math.abs(slipAngle) - assistsBalance.virtualCasterMinSlipAngle) / 0.35);
    const selfAlignSteer = Math.max(-DRIFT_MAX_STEER_LOCK, Math.min(DRIFT_MAX_STEER_LOCK, -slipAngle));
    const partialInputFactor = Math.max(0, 1 - Math.abs(input.steering));
    const assistBlend = assistsBalance.virtualCasterAuthority * slideIntensity * partialInputFactor;
    steerAngle = rawSteerAngle * (1 - assistBlend) + selfAlignSteer * assistBlend;
  }
  const hbBalance = balance.handbrake;
  const tireBalance = balance.tires;
  const isManual = options?.isManual ?? false;
  const isStuntIntent = Boolean(input.handbrake) || Math.abs(input.steering) > 0.65;
  const isUphill = (options?.forwardY ?? 0) > 0.05;
  const isReverseThrottle = !isManual && options?.currentGear === -1 && input.brake > 0.05 && input.brake >= throttle && forwardSpeed <= 0.1;
  const isReverseBrake = !isManual && options?.currentGear === -1 && throttle > 0.05 && throttle > input.brake && forwardSpeed < -REVERSE_TRANSITION_SPEED && !isStuntIntent && !isUphill;
  const isForwardBrake = input.brake > 0.05 && !isReverseThrottle && (forwardSpeed > BRAKE_SPEED_THRESHOLD || Math.abs(forwardSpeed) > BRAKE_SPEED_THRESHOLD || options?.currentGear !== -1);
  const isBraking = isForwardBrake || isReverseBrake;
  const effectiveBrakeInput = isReverseBrake ? throttle : input.brake;
  const isHeavyBrake = effectiveBrakeInput > 0.45;
  const isWheelLockup = isBraking && isHeavyBrake && !absEnabled;
  if (isBraking && isHeavyBrake && absEnabled) {
    absActive = true;
  }
  const sideStiffness = surfaceDef.sideFrictionStiffness ?? 1;
  for (let i = 0; i < config.wheels.length; i++) {
    const wheel = config.wheels[i];
    let brakeForce = 0;
    if (isBraking) {
      const forwardY = options?.forwardY ?? 0;
      const downhillShift = Math.max(0, -forwardY) * 0.28;
      const frontBias = clamp(config.brakes.frontBias + downhillShift, 0.5, 0.8);
      const rearBias = 1 - frontBias;
      const brakeMultiplier = wheel.steerable ? frontBias * 2 : rearBias * 2;
      const rawForce = config.brakes.maxForce * effectiveBrakeInput * brakeMultiplier;
      const absModulation = wheel.steerable ? 0.88 : 0.48;
      brakeForce = absActive ? rawForce * absModulation : rawForce;
    }
    const localSlipAngle = wheel.steerable ? Math.abs(slipAngle + steerAngle) : Math.abs(slipAngle);
    const gripCurve = wheel.steerable ? tireModel.front : tireModel.rear;
    const peakAngle = gripCurve.peakSlipAngle;
    const effectiveBaseGrip = gripCurve.baseGrip * tireGripMultiplier;
    const effectiveSlideGrip = gripCurve.slideGrip * tireGripMultiplier;
    let currentFriction;
    const slipBreakThreshold = peakAngle * 0.45;
    const slipRange = Math.PI / 4.5;
    if (localSlipAngle > slipBreakThreshold) {
      const overSlip = Math.min(1, (localSlipAngle - slipBreakThreshold) / slipRange);
      const smoothDrop = overSlip * overSlip * (3 - 2 * overSlip);
      currentFriction = effectiveBaseGrip - (effectiveBaseGrip - effectiveSlideGrip) * smoothDrop;
    } else {
      currentFriction = effectiveBaseGrip;
    }
    if (surfaceDef.looseSurfaceTractionLoss && speedKmh > 1) {
      const speedRamp = Math.min(1, speedKmh / 20);
      const effectiveLooseLoss = surfaceDef.looseSurfaceTractionLoss * looseTractionMultiplier;
      const continuousShear = effectiveLooseLoss * tireBalance.looseSurfaceShearScale * speedRamp;
      const throttleChurn = throttle > 0.1 && wheel.powered ? effectiveLooseLoss * (1 - tireBalance.looseSurfaceShearScale) * throttle : 0;
      const totalLooseLoss = continuousShear + throttleChurn;
      const axleTractionLoss = wheel.steerable ? totalLooseLoss * tireBalance.looseSurfaceFrontWeight : totalLooseLoss * tireBalance.looseSurfaceRearWeight;
      currentFriction *= Math.max(tireBalance.looseSurfaceGripFloor, 1 - axleTractionLoss);
    }
    if (input.handbrake && !wheel.steerable) {
      brakeForce = Math.max(
        config.brakes.handbrakeForce * hbBalance.rearLockupImpulseMultiplier,
        hbBalance.minLockupBrakeForce
      );
      currentFriction *= config.handling.assists.driftGripMultiplier;
    }
    if (input.handbrake && wheel.steerable) {
      currentFriction *= hbBalance.frontSteerYieldMultiplier;
    }
    if (tireBalance.loadSensitivityFactor > 0 && typeof controller.wheelSuspensionLength === "function") {
      const restLen = wheel.suspensionRestLength;
      const currentLen = controller.wheelSuspensionLength(i) ?? restLen;
      const compression = Math.max(0, restLen - currentLen);
      const cornerMass = (config.chassisMass || 1250) / Math.max(1, config.wheels.length);
      const nominalFz = cornerMass * 9.81;
      const dynamicFz = nominalFz + compression * wheel.suspensionStiffness;
      const loadDelta = (dynamicFz - nominalFz) / Math.max(1, nominalFz);
      const muLoad = 1 - tireBalance.loadSensitivityFactor * loadDelta;
      currentFriction *= Math.max(0.75, Math.min(1.25, muLoad));
    }
    if (!wheel.steerable && throttle > 0.15 && Math.abs(slipAngle) > 0.1) {
      const rearOversteerBias = tireBalance.rearOversteerLateralBias ?? 0.94;
      currentFriction *= rearOversteerBias;
    }
    let wheelSideStiffness = sideStiffness;
    if (tireBalance.frictionEllipseCoupling > 0) {
      const maxBrake = config.brakes.maxForce || 1;
      const brakeDemand = isBraking ? Math.min(1, brakeForce / maxBrake) : 0;
      const throttleDemand = throttle > 0.35 && wheel.powered && Math.abs(slipAngle) > 0.12 ? Math.min(1, throttle * 1.1) : 0;
      const longDemand = Math.min(1, brakeDemand + throttleDemand);
      if (longDemand > 0.1) {
        const couplingFactor = tireBalance.frictionEllipseCoupling * longDemand;
        const ellipseScale = Math.sqrt(Math.max(0.2, 1 - couplingFactor * couplingFactor));
        wheelSideStiffness *= ellipseScale;
      }
    }
    if (throttle > 0.1 && wheel.powered) {
      const slipAmount = Math.min(1, Math.abs(slipAngle) / 0.35);
      const throttleSpin = throttle * (0.6 + 0.4 * slipAmount);
      const lateralDecay = wheel.steerable ? 1 - throttleSpin * 0.5 : 1 - throttleSpin * 0.78;
      wheelSideStiffness *= Math.max(wheel.steerable ? 0.35 : 0.22, lateralDecay);
    }
    const speedAbs = Math.abs(forwardSpeed);
    if (speedAbs < (tireBalance.lowSpeedViscousBlend ?? 1.2) && throttle < 0.05 && !input.handbrake) {
      const stopBlend = 1 - speedAbs / (tireBalance.lowSpeedViscousBlend ?? 1.2);
      currentFriction = currentFriction * (1 - stopBlend * 0.3) + effectiveBaseGrip * 1.2 * (stopBlend * 0.3);
      wheelSideStiffness = Math.max(wheelSideStiffness, 1 + stopBlend * 0.35);
    }
    if (!tcsEnabled && throttle > 0.45 && wheel.powered && speedKmh < 65) {
      wheelSideStiffness *= 0.72;
    }
    if (!espEnabled && !wheel.steerable && Math.abs(slipAngle) > 0.18 && !isCountersteer) {
      wheelSideStiffness *= 0.75;
    }
    if (isWheelLockup) {
      currentFriction = Math.min(currentFriction, effectiveSlideGrip * 0.5);
      if (wheel.steerable) {
        currentFriction *= 0.3;
        wheelSideStiffness *= 0.25;
      }
    }
    const appliedSteerAngle = steerAngle;
    const safeFriction = Number.isFinite(currentFriction) ? Math.max(0, currentFriction) : 1;
    const safeBrake = Number.isFinite(brakeForce) ? Math.max(0, brakeForce) : 0;
    const safeSteer = Number.isFinite(appliedSteerAngle) ? appliedSteerAngle : 0;
    controller.setWheelFrictionSlip(i, safeFriction);
    controller.setWheelBrake(i, safeBrake);
    _gripsBuffer[i] = safeFriction;
    if (typeof controller.setWheelSideFrictionStiffness === "function") {
      controller.setWheelSideFrictionStiffness(i, wheelSideStiffness);
    }
    if (wheel.steerable) {
      controller.setWheelSteering(i, safeSteer);
    }
  }
  return {
    grips: _gripsBuffer,
    surface,
    steerAngle: Number.isFinite(steerAngle) ? steerAngle : 0,
    absActive,
    tireType: tireDef.id
  };
}

// src/utils/physics/aerodynamics.ts
import { Vector3 as Vector33, Quaternion } from "three";
var _bodyQuat = new Quaternion();
var _downVector = new Vector33();
var _waterDragImpulse = new Vector33();
var _aeroDragImpulse = new Vector33();
function applyAerodynamics(body, config, forwardSpeed, velocity, posY, dt, aeroDragMultiplier = 1) {
  const bodyRot = body.rotation();
  _bodyQuat.set(bodyRot.x, bodyRot.y, bodyRot.z, bodyRot.w);
  _downVector.set(0, -1, 0).applyQuaternion(_bodyQuat);
  const safeSpeed = Number.isFinite(forwardSpeed) ? Math.abs(forwardSpeed) : 0;
  const safeDt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  const rawDownforce = safeSpeed * config.aerodynamics.downforceFactor * safeDt;
  const mass = typeof body.mass === "function" ? body.mass() : config.chassisMass || 150;
  const maxDownforce = mass * 9.81 * 0.7 * safeDt;
  const clampedDownforce = Math.min(rawDownforce, maxDownforce);
  if (Number.isFinite(clampedDownforce) && clampedDownforce > 0) {
    _downVector.multiplyScalar(clampedDownforce);
    if (Number.isFinite(_downVector.x) && Number.isFinite(_downVector.y) && Number.isFinite(_downVector.z)) {
      body.applyImpulse(_downVector, true);
    }
  }
  const WATER_SURFACE_CHASSIS_Y = -7.15;
  if (Number.isFinite(posY) && posY < WATER_SURFACE_CHASSIS_Y) {
    const depth = Math.max(0, WATER_SURFACE_CHASSIS_Y - posY);
    const dragFactor = depth * 80 * safeDt;
    _waterDragImpulse.set(-velocity.x * dragFactor, 0, -velocity.z * dragFactor);
    if (Number.isFinite(_waterDragImpulse.x) && Number.isFinite(_waterDragImpulse.z)) {
      body.applyImpulse(_waterDragImpulse, true);
    }
  }
  const planarSpeedSq = velocity.x * velocity.x + velocity.z * velocity.z;
  if (planarSpeedSq > 0.25 && safeDt > 0) {
    const planarSpeed = Math.sqrt(planarSpeedSq);
    const cd = config.aerodynamics.dragCoefficient ?? DEFAULT_DRAG_COEFFICIENT;
    const area = config.aerodynamics.frontalArea ?? DEFAULT_FRONTAL_AREA;
    const customMult = config.aerodynamics.dragMultiplier ?? 1;
    const totalMultiplier = customMult * aeroDragMultiplier;
    const rawDragForce = 0.5 * AIR_DENSITY * cd * area * planarSpeedSq * AERO_FORCE_SCALE * totalMultiplier;
    const dragImpulseMag = rawDragForce * safeDt;
    const maxDragImpulse = mass * planarSpeed * 0.85;
    const clampedDrag = Math.min(dragImpulseMag, maxDragImpulse);
    _aeroDragImpulse.set(
      -(velocity.x / planarSpeed) * clampedDrag,
      0,
      -(velocity.z / planarSpeed) * clampedDrag
    );
    if (Number.isFinite(_aeroDragImpulse.x) && Number.isFinite(_aeroDragImpulse.z)) {
      body.applyImpulse(_aeroDragImpulse, true);
    }
  }
}

// src/utils/physics/assists.ts
import { Vector3 as Vector34, Quaternion as Quaternion2 } from "three";
var _bodyQuat2 = new Quaternion2();
var _invBodyQuat = new Quaternion2();
var _worldAngVel = new Vector34();
var _localAngVel = new Vector34();
var _localTorque = new Vector34();
var _worldTorque = new Vector34();
function applyAssists(body, config, input, forwardSpeed, dt, balance = DRIVING_MODEL_BALANCE, assists, prevSteering = 0) {
  const angvel = body.angvel();
  const rot = body.rotation();
  _bodyQuat2.set(rot.x, rot.y, rot.z, rot.w);
  _invBodyQuat.copy(_bodyQuat2).invert();
  _worldAngVel.set(angvel.x, angvel.y, angvel.z);
  _localAngVel.copy(_worldAngVel).applyQuaternion(_invBodyQuat);
  let localTorqueX = 0;
  let localTorqueY = 0;
  let localTorqueZ = 0;
  const mass = typeof body.mass === "function" ? body.mass() : config.chassisMass || 150;
  const assistsBalance = balance.assists;
  const hbBalance = balance.handbrake;
  const espEnabled = assists?.espEnabled ?? true;
  if (espEnabled && !input.handbrake) {
    const isMovingForward = forwardSpeed > 1;
    const absSpeed = Math.abs(forwardSpeed);
    const steerVelocity = Math.abs(input.steering - prevSteering) / Math.max(1e-3, dt);
    const flickGain = assistsBalance.flickAttenuationGain ?? 0.25;
    const flickAttenuation = clamp(1 - steerVelocity / 4 * flickGain, 0.4, 1);
    if (isMovingForward && Math.abs(input.steering) > assistsBalance.steerAssistDeadzone && absSpeed > 1.5) {
      const isCounterSteering = Math.sign(input.steering) !== Math.sign(_localAngVel.y) && Math.abs(_localAngVel.y) > 0.25;
      if (isCounterSteering) {
        const counterDamping = assistsBalance.countersteerDampingBase + Math.abs(input.steering) * 0.5;
        localTorqueY -= _localAngVel.y * counterDamping * config.handling.assists.yawDamping * mass * dt * 4.2;
      } else {
        if (Math.abs(_localAngVel.y) < 0.65) {
          const speedRamp = Math.min(1, absSpeed / 8);
          const entryRamp = 1 - Math.abs(_localAngVel.y) / 0.65;
          const turnInTorque = input.steering * speedRamp * entryRamp * assistsBalance.turnInTorqueGain * mass * dt;
          localTorqueY += turnInTorque;
        }
        const targetYawRate = input.steering * Math.min(2.2, absSpeed / 12 + 1.2);
        const excessYaw = _localAngVel.y - targetYawRate;
        if (Math.sign(_localAngVel.y) === Math.sign(input.steering) && Math.abs(_localAngVel.y) > Math.abs(targetYawRate) + 0.15) {
          localTorqueY -= excessYaw * Math.max(0.24, config.handling.assists.yawDamping * 2.2) * mass * dt * 2.5 * flickAttenuation;
        }
        if (Math.abs(_localAngVel.y) >= 0.65 && Math.sign(_localAngVel.y) === Math.sign(input.steering)) {
          const excessAng = _localAngVel.y - Math.sign(_localAngVel.y) * 0.65;
          localTorqueY -= excessAng * config.handling.assists.yawDamping * mass * dt * 1.2 * flickAttenuation;
        }
      }
    } else if (isMovingForward) {
      const isPowerSliding = input.throttle > 0.15 && Math.abs(_localAngVel.y) < 1.8;
      if (!isPowerSliding && Math.abs(_localAngVel.y) > 0.2) {
        localTorqueY -= _localAngVel.y * Math.max(0.18, config.handling.assists.yawDamping * 2) * mass * dt * 1.5;
      }
    } else {
      if (forwardSpeed < -1.2 && Math.abs(_localAngVel.y) > 0.35 && !input.handbrake) {
        const isIntentionalTurn = Math.abs(input.steering) > 0.65;
        if (!isIntentionalTurn) {
          const reverseDamping = 1.6 * mass * dt;
          localTorqueY -= _localAngVel.y * reverseDamping;
        }
      }
    }
  } else {
    if (Math.abs(_localAngVel.y) > hbBalance.maxYawRateCeiling) {
      const excessSpin = Math.sign(_localAngVel.y) * (Math.abs(_localAngVel.y) - hbBalance.maxYawRateCeiling);
      localTorqueY -= excessSpin * mass * dt * hbBalance.yawExcessDampingGain;
    }
  }
  if (Math.abs(_localAngVel.x) > 0.04) {
    const isUnderThrottle = input.throttle > 0.1;
    const isPitchingUp = _localAngVel.x < -0.04;
    const isLowSpeedLaunch = Math.abs(forwardSpeed) < 12.5;
    let dampMultiplier = assistsBalance.pitchDampingNormal;
    if (isPitchingUp) {
      dampMultiplier = isUnderThrottle && isLowSpeedLaunch ? assistsBalance.pitchDampingThrottleUp : 0;
    }
    localTorqueX = -_localAngVel.x * dampMultiplier * mass * dt;
  }
  if (Math.abs(_localAngVel.z) > 0.08) {
    const rollDampingMultiplier = input.handbrake ? hbBalance.rollDampingBoost : assistsBalance.rollDampingNormal;
    localTorqueZ = -_localAngVel.z * rollDampingMultiplier * mass * dt;
  }
  const sizeX = config.chassisSize[0];
  const sizeY = config.chassisSize[1];
  const sizeZ = config.chassisSize[2];
  const iXx = 1 / 12 * mass * (sizeY * sizeY + sizeZ * sizeZ);
  const iYy = 1 / 12 * mass * (sizeX * sizeX + sizeZ * sizeZ);
  const iZz = 1 / 12 * mass * (sizeX * sizeX + sizeY * sizeY);
  if (localTorqueX !== 0 && Math.abs(_localAngVel.x) > 0.01) {
    if (Math.sign(localTorqueX) !== Math.sign(_localAngVel.x)) {
      const maxImpulseX = 0.85 * iXx * Math.abs(_localAngVel.x);
      localTorqueX = clamp(localTorqueX, -maxImpulseX, maxImpulseX);
    }
  }
  if (localTorqueZ !== 0 && Math.abs(_localAngVel.z) > 0.01) {
    if (Math.sign(localTorqueZ) !== Math.sign(_localAngVel.z)) {
      const maxImpulseZ = 0.85 * iZz * Math.abs(_localAngVel.z);
      localTorqueZ = clamp(localTorqueZ, -maxImpulseZ, maxImpulseZ);
    }
  }
  if (localTorqueY !== 0 && Math.abs(_localAngVel.y) > 0.01) {
    if (Math.sign(localTorqueY) !== Math.sign(_localAngVel.y)) {
      const maxImpulseY = 0.9 * iYy * Math.abs(_localAngVel.y);
      localTorqueY = clamp(localTorqueY, -maxImpulseY, maxImpulseY);
    }
  }
  if (localTorqueX !== 0 || localTorqueY !== 0 || localTorqueZ !== 0) {
    _localTorque.set(localTorqueX, localTorqueY, localTorqueZ);
    _worldTorque.copy(_localTorque).applyQuaternion(_bodyQuat2);
    if (Number.isFinite(_worldTorque.x) && Number.isFinite(_worldTorque.y) && Number.isFinite(_worldTorque.z)) {
      body.applyTorqueImpulse(_worldTorque, true);
    }
  }
  const espActive = espEnabled && Math.abs(localTorqueY) > 1e-3;
  return { espActive };
}

// src/utils/physics/suspension.ts
import { Vector3 as Vector35, Quaternion as Quaternion3 } from "three";
var _localPoint = new Vector35();
var _worldPoint = new Vector35();
var _impulse = new Vector35();
var _bodyPos = new Vector35();
var _bodyQuat3 = new Quaternion3();
var _angvel = new Vector35();
var _localAngvel = new Vector35();
var _pitchTorque = new Vector35();
var _invQuat = new Quaternion3();
var _forward = new Vector35();
function applyAntiRollBars(body, controller, config, dt, balance = DRIVING_MODEL_BALANCE.suspension) {
  if (!config.suspension) return;
  const pos = body.translation();
  const quat = body.rotation();
  _bodyPos.set(pos.x, pos.y, pos.z);
  _bodyQuat3.set(quat.x, quat.y, quat.z, quat.w);
  const angvel = typeof body.angvel === "function" ? body.angvel() : { x: 0, y: 0, z: 0 };
  _angvel.set(angvel.x, angvel.y, angvel.z);
  _invQuat.copy(_bodyQuat3).invert();
  _localAngvel.copy(_angvel).applyQuaternion(_invQuat);
  if (config.suspension.frontAntiRollBarStiffness > 0) {
    applyAxleARB(body, controller, config, 0, 1, config.suspension.frontAntiRollBarStiffness, dt, balance);
  }
  if (config.suspension.rearAntiRollBarStiffness > 0) {
    applyAxleARB(body, controller, config, 2, 3, config.suspension.rearAntiRollBarStiffness, dt, balance);
  }
  applyPitchStabilization(body, controller, config, dt, balance);
}
function applyPitchStabilization(body, controller, config, dt, balance = DRIVING_MODEL_BALANCE.suspension) {
  if (config.wheels.length < 4) return;
  const pos = body.translation();
  const quat = body.rotation();
  _bodyPos.set(pos.x, pos.y, pos.z);
  _bodyQuat3.set(quat.x, quat.y, quat.z, quat.w);
  const flLength = controller.wheelSuspensionLength(0) ?? config.wheels[0].suspensionRestLength;
  const frLength = controller.wheelSuspensionLength(1) ?? config.wheels[1].suspensionRestLength;
  const rlLength = controller.wheelSuspensionLength(2) ?? config.wheels[2].suspensionRestLength;
  const rrLength = controller.wheelSuspensionLength(3) ?? config.wheels[3].suspensionRestLength;
  const frontAvgRest = (config.wheels[0].suspensionRestLength + config.wheels[1].suspensionRestLength) * 0.5;
  const rearAvgRest = (config.wheels[2].suspensionRestLength + config.wheels[3].suspensionRestLength) * 0.5;
  const frontAvgLen = (flLength + frLength) * 0.5;
  const rearAvgLen = (rlLength + rrLength) * 0.5;
  const frontCompression = frontAvgRest - frontAvgLen;
  const rearCompression = rearAvgRest - rearAvgLen;
  const pitchCompressionDelta = frontCompression - rearCompression;
  const mass = typeof body.mass === "function" ? body.mass() : config.chassisMass || 150;
  const baseAntiSquatStiffness = config.suspension?.antiSquatStiffness ?? 24;
  const suspBalance = balance;
  _forward.set(0, 0, 1).applyQuaternion(_bodyQuat3);
  const slopeSine = _forward.y;
  const staticSlopeCompressionDelta = -slopeSine * 0.038;
  const dynamicPitchCompressionDelta = pitchCompressionDelta - staticSlopeCompressionDelta;
  const squatMultiplier = dynamicPitchCompressionDelta < 0 ? 2 : 1;
  const maxLinearDiveDelta = 0.14;
  const effectivePitchCompressionDelta = dynamicPitchCompressionDelta > maxLinearDiveDelta ? maxLinearDiveDelta + (dynamicPitchCompressionDelta - maxLinearDiveDelta) * 0.1 : dynamicPitchCompressionDelta;
  const minCompression = Math.min(frontCompression, rearCompression);
  const highGFactor = clamp((minCompression - 0.02) / 0.04, 0, 1);
  const loopTorqueAttenuation = 1 - highGFactor * 0.85;
  const pitchStiffness = baseAntiSquatStiffness * mass * suspBalance.antiSquatMassScale * squatMultiplier;
  let pitchRestoringTorque = -effectivePitchCompressionDelta * pitchStiffness;
  const maxRestoringTorque = mass * suspBalance.maxRestoringPitchTorqueG;
  pitchRestoringTorque = clamp(pitchRestoringTorque, -maxRestoringTorque, maxRestoringTorque);
  pitchRestoringTorque *= loopTorqueAttenuation;
  const slopeFrontOffset = Math.max(0, slopeSine) * 0.04;
  const effectiveFrontCompression = frontCompression + slopeFrontOffset;
  if (effectiveFrontCompression < 0.05 && rearCompression > 0.02 && highGFactor < 0.8) {
    const unweightedSeverity = Math.min(1, Math.max(0, (0.05 - effectiveFrontCompression) / 0.05));
    pitchRestoringTorque += unweightedSeverity * mass * suspBalance.antiWheeliePitchMultiplier * (1 - highGFactor);
  }
  const angvel = typeof body.angvel === "function" ? body.angvel() : { x: 0, y: 0, z: 0 };
  _angvel.set(angvel.x, angvel.y, angvel.z);
  _invQuat.copy(_bodyQuat3).invert();
  _localAngvel.copy(_angvel).applyQuaternion(_invQuat);
  const effectivePitchDampingScale = suspBalance.pitchDampingMassScale * (1 - highGFactor * 0.8);
  const pitchDamping = -_localAngvel.x * mass * effectivePitchDampingScale;
  const sizeY = config.chassisSize[1];
  const sizeZ = config.chassisSize[2];
  const iXx = 1 / 12 * mass * (sizeY * sizeY + sizeZ * sizeZ);
  const maxPitchDampImpulse = 0.85 * iXx * Math.abs(_localAngvel.x);
  const clampedPitchDampImpulse = clamp(pitchDamping * dt, -maxPitchDampImpulse, maxPitchDampImpulse);
  const totalPitchTorque = pitchRestoringTorque * dt + clampedPitchDampImpulse;
  if (Number.isFinite(totalPitchTorque)) {
    _pitchTorque.set(totalPitchTorque, 0, 0).applyQuaternion(_bodyQuat3);
    if (Number.isFinite(_pitchTorque.x) && Number.isFinite(_pitchTorque.y) && Number.isFinite(_pitchTorque.z)) {
      body.applyTorqueImpulse(_pitchTorque, true);
    }
  }
}
function applyAxleARB(body, controller, config, leftIndex, rightIndex, stiffness, dt, balance = DRIVING_MODEL_BALANCE.suspension) {
  const leftGrounded = typeof controller.wheelIsInContact === "function" ? controller.wheelIsInContact(leftIndex) : true;
  const rightGrounded = typeof controller.wheelIsInContact === "function" ? controller.wheelIsInContact(rightIndex) : true;
  if (!leftGrounded && !rightGrounded) return;
  const leftLength = controller.wheelSuspensionLength(leftIndex);
  const rightLength = controller.wheelSuspensionLength(rightIndex);
  if (leftLength == null || rightLength == null) return;
  const leftWheel = config.wheels[leftIndex];
  const rightWheel = config.wheels[rightIndex];
  const leftCompression = leftWheel.suspensionRestLength - leftLength;
  const rightCompression = rightWheel.suspensionRestLength - rightLength;
  const compressionDelta = leftCompression - rightCompression;
  if (Math.abs(compressionDelta) < 1e-4) return;
  const mass = typeof body.mass === "function" ? body.mass() : config.chassisMass || 150;
  const springAntiRollForce = compressionDelta * stiffness * mass * balance.antiRollBarMassScale;
  const rollDampingForce = -_localAngvel.z * mass * (stiffness * 0.1);
  let antiRollForce = springAntiRollForce + rollDampingForce;
  const maxArbForce = mass * 9.81 * 1.5;
  antiRollForce = clamp(antiRollForce, -maxArbForce, maxArbForce);
  if (Number.isFinite(antiRollForce)) {
    applyWheelForce(body, controller, leftIndex, antiRollForce * dt);
    applyWheelForce(body, controller, rightIndex, -antiRollForce * dt);
  }
}
function applyWheelForce(body, controller, wheelIndex, forceY) {
  if (!Number.isFinite(forceY) || Math.abs(forceY) < 1e-5) return;
  const conn = controller.wheelChassisConnectionPointCs(wheelIndex);
  if (!conn) return;
  _localPoint.set(conn.x, conn.y, conn.z);
  _worldPoint.copy(_localPoint).applyQuaternion(_bodyQuat3).add(_bodyPos);
  _impulse.set(0, forceY, 0).applyQuaternion(_bodyQuat3);
  if (Number.isFinite(_impulse.x) && Number.isFinite(_impulse.y) && Number.isFinite(_impulse.z) && Number.isFinite(_worldPoint.x) && Number.isFinite(_worldPoint.y) && Number.isFinite(_worldPoint.z)) {
    body.applyImpulseAtPoint(_impulse, _worldPoint, true);
  }
}
var _prevSuspensionLengths = [0.32, 0.32, 0.32, 0.32];
var _landingTimer = 0;
function resetSuspensionBumpStops(controller, config) {
  for (let i = 0; i < _prevSuspensionLengths.length; i++) {
    _prevSuspensionLengths[i] = 0.32;
  }
  _landingTimer = 0;
  if (controller && config) {
    for (let i = 0; i < config.wheels.length; i++) {
      const wheel = config.wheels[i];
      controller.setWheelSuspensionStiffness?.(i, wheel.suspensionStiffness);
      const c0 = wheel.suspensionCompression ?? wheel.suspensionDamping * 0.75;
      const r0 = wheel.suspensionRelaxation ?? wheel.suspensionDamping * 1.15;
      controller.setWheelSuspensionCompression?.(i, c0);
      controller.setWheelSuspensionRelaxation?.(i, r0);
    }
  }
}
function applyProgressiveSuspensionDynamics(controller, config, options) {
  if (!controller || !config) return;
  const dt = options?.dt ?? 1 / 60;
  const forwardSpeed = options?.forwardSpeed ?? 0;
  const isAirborne = options?.isAirborne ?? false;
  if (isAirborne) {
    _landingTimer = 0.4;
  } else if (_landingTimer > 0) {
    _landingTimer = Math.max(0, _landingTimer - dt);
  }
  const isLanding = _landingTimer > 0;
  let allWheelsHeavyCompression = true;
  for (let i = 0; i < config.wheels.length; i++) {
    const len = controller.wheelSuspensionLength(i) ?? 0.32;
    if (len > 0.22) {
      allWheelsHeavyCompression = false;
      break;
    }
  }
  const isLoopCentripetalLoad = !isLanding && forwardSpeed > 18 && allWheelsHeavyCompression || options === void 0 && allWheelsHeavyCompression;
  for (let i = 0; i < config.wheels.length; i++) {
    const wheel = config.wheels[i];
    const currentLen = controller.wheelSuspensionLength(i);
    if (currentLen == null || !Number.isFinite(currentLen)) continue;
    const prevLen = _prevSuspensionLengths[i] ?? currentLen;
    const suspVel = dt > 1e-4 ? (currentLen - prevLen) / dt : 0;
    _prevSuspensionLengths[i] = currentLen;
    const restLen = wheel.suspensionRestLength;
    const minLen = wheel.minSuspensionLength ?? Math.max(0.12, restLen - wheel.suspensionTravel);
    const k0 = wheel.suspensionStiffness;
    const c0 = wheel.suspensionCompression ?? wheel.suspensionDamping * 0.75;
    const r0 = wheel.suspensionRelaxation ?? wheel.suspensionDamping * 1.15;
    const bufferRange = 0.04;
    const bumpStopThreshold = minLen + bufferRange;
    if (currentLen < bumpStopThreshold) {
      const penetration = clamp((bumpStopThreshold - currentLen) / bufferRange, 0, 1);
      const ramp = penetration * penetration * (3 - 2 * penetration);
      const isRebounding = suspVel > 0.01;
      if (isRebounding) {
        const effectiveStiffness = k0;
        const effectiveCompression = c0;
        const effectiveRelaxation = r0 * (1.8 + 0.8 * ramp);
        controller.setWheelSuspensionStiffness?.(i, effectiveStiffness);
        controller.setWheelSuspensionCompression?.(i, effectiveCompression);
        controller.setWheelSuspensionRelaxation?.(i, effectiveRelaxation);
      } else {
        const maxStiffness = isLoopCentripetalLoad ? Math.max(k0 * 6, 185) : Math.min(k0 * 1.35, 42);
        const effectiveStiffness = k0 + (maxStiffness - k0) * ramp;
        const dampScale = Math.sqrt(effectiveStiffness / k0);
        const landingDampBoost = isLanding ? 1 + 2.5 * ramp : 1;
        const effectiveCompression = c0 * Math.max(dampScale, landingDampBoost);
        const effectiveRelaxation = r0 * dampScale;
        controller.setWheelSuspensionStiffness?.(i, effectiveStiffness);
        controller.setWheelSuspensionCompression?.(i, effectiveCompression);
        controller.setWheelSuspensionRelaxation?.(i, effectiveRelaxation);
      }
    } else {
      controller.setWheelSuspensionStiffness?.(i, k0);
      controller.setWheelSuspensionCompression?.(i, c0);
      controller.setWheelSuspensionRelaxation?.(i, r0);
    }
  }
}

// src/utils/physics/collisionGovernor.ts
import { Vector3 as Vector36, Quaternion as Quaternion4 } from "three";
var MAX_NATURAL_YAW_RATE = 2.8;
var MAX_NATURAL_PITCH_RATE = 2;
var MAX_GROUNDED_LOOP_PITCH_RATE = 6.5;
var MAX_NATURAL_ROLL_RATE = 2.2;
var COLLISION_DISSIPATION_DECAY_RATE = 18;
var _angvel2 = new Vector36();
var _localAngvel2 = new Vector36();
var _bodyQuat4 = new Quaternion4();
var _invQuat2 = new Quaternion4();
var _localImpulse = new Vector36();
var _worldImpulse = new Vector36();
var _inactiveResult = {
  active: false,
  excessYaw: 0,
  excessPitch: 0,
  excessRoll: 0,
  impulse: { x: 0, y: 0, z: 0 }
};
function applyCollisionAngularGovernor(body, config, dt, options) {
  if (dt <= 0 || !body) return _inactiveResult;
  const angvel = typeof body.angvel === "function" ? body.angvel() : null;
  if (!angvel || !Number.isFinite(angvel.x) || !Number.isFinite(angvel.y) || !Number.isFinite(angvel.z)) {
    return _inactiveResult;
  }
  const rot = typeof body.rotation === "function" ? body.rotation() : null;
  if (!rot || !Number.isFinite(rot.x) || !Number.isFinite(rot.y) || !Number.isFinite(rot.z) || !Number.isFinite(rot.w)) {
    return _inactiveResult;
  }
  _angvel2.set(angvel.x, angvel.y, angvel.z);
  _bodyQuat4.set(rot.x, rot.y, rot.z, rot.w);
  _invQuat2.copy(_bodyQuat4).invert();
  _localAngvel2.copy(_angvel2).applyQuaternion(_invQuat2);
  const localX = _localAngvel2.x;
  const localY = _localAngvel2.y;
  const localZ = _localAngvel2.z;
  const absPitch = Math.abs(localX);
  const absYaw = Math.abs(localY);
  const absRoll = Math.abs(localZ);
  const isHighSpeed = options?.forwardSpeed != null && Math.abs(options.forwardSpeed) > 10;
  const maxPitchRate = options?.isGrounded || isHighSpeed ? MAX_GROUNDED_LOOP_PITCH_RATE : MAX_NATURAL_PITCH_RATE;
  if (absPitch <= maxPitchRate && absYaw <= MAX_NATURAL_YAW_RATE && absRoll <= MAX_NATURAL_ROLL_RATE) {
    return _inactiveResult;
  }
  const mass = typeof body.mass === "function" ? body.mass() : config.chassisMass || 1350;
  const sizeX = config.chassisSize[0];
  const sizeY = config.chassisSize[1];
  const sizeZ = config.chassisSize[2];
  const iXx = 1 / 12 * mass * (sizeY * sizeY + sizeZ * sizeZ);
  const iYy = 1 / 12 * mass * (sizeX * sizeX + sizeZ * sizeZ);
  const iZz = 1 / 12 * mass * (sizeX * sizeX + sizeY * sizeY);
  const decayFactor = 1 - Math.exp(-COLLISION_DISSIPATION_DECAY_RATE * dt);
  const safeFactor = clamp(decayFactor, 0, 0.85);
  let impulseX = 0;
  let impulseY = 0;
  let impulseZ = 0;
  let excessPitch = 0;
  if (absPitch > maxPitchRate) {
    excessPitch = localX > 0 ? localX - maxPitchRate : localX + maxPitchRate;
    impulseX = -excessPitch * iXx * safeFactor;
  }
  let excessYaw = 0;
  if (absYaw > MAX_NATURAL_YAW_RATE) {
    excessYaw = localY > 0 ? localY - MAX_NATURAL_YAW_RATE : localY + MAX_NATURAL_YAW_RATE;
    impulseY = -excessYaw * iYy * safeFactor;
  }
  let excessRoll = 0;
  if (absRoll > MAX_NATURAL_ROLL_RATE) {
    excessRoll = localZ > 0 ? localZ - MAX_NATURAL_ROLL_RATE : localZ + MAX_NATURAL_ROLL_RATE;
    impulseZ = -excessRoll * iZz * safeFactor;
  }
  _localImpulse.set(impulseX, impulseY, impulseZ);
  _worldImpulse.copy(_localImpulse).applyQuaternion(_bodyQuat4);
  if (Number.isFinite(_worldImpulse.x) && Number.isFinite(_worldImpulse.y) && Number.isFinite(_worldImpulse.z)) {
    body.applyTorqueImpulse(_worldImpulse, true);
  }
  return {
    active: true,
    excessYaw,
    excessPitch,
    excessRoll,
    impulse: { x: impulseX, y: impulseY, z: impulseZ }
  };
}

// src/utils/physics/chassisDynamics.ts
import { Vector3 as Vector37, Quaternion as Quaternion5 } from "three";
var _bodyQuat5 = new Quaternion5();
var _invQuat3 = new Quaternion5();
var _angvel3 = new Vector37();
var _localAngvel3 = new Vector37();
function createChassisDynamicsState() {
  return {
    roll: 0,
    rollVelocity: 0,
    pitch: 0,
    pitchVelocity: 0,
    heave: 0,
    heaveVelocity: 0,
    prevForwardSpeed: 0,
    isInitialized: false
  };
}
function resetChassisDynamics(visualObj, state) {
  state.roll = 0;
  state.rollVelocity = 0;
  state.pitch = 0;
  state.pitchVelocity = 0;
  state.heave = 0;
  state.heaveVelocity = 0;
  state.prevForwardSpeed = 0;
  state.isInitialized = false;
  if (visualObj) {
    visualObj.position.y = 0;
    visualObj.rotation.x = 0;
    visualObj.rotation.z = 0;
  }
}
function updateDampedSpring(current, velocity, target, naturalFrequency, dampingRatio, dt, maxVelocity = 25) {
  const safeDt = Math.max(1e-4, Math.min(dt, 0.05));
  const subDt = safeDt * 0.5;
  const omegaSq = naturalFrequency * naturalFrequency;
  const twoZetaOmega = 2 * dampingRatio * naturalFrequency;
  let cur = current;
  let vel = velocity;
  for (let i = 0; i < 2; i++) {
    const error = cur - target;
    const accel = -omegaSq * error - twoZetaOmega * vel;
    vel += accel * subDt;
    vel = clamp(vel, -maxVelocity, maxVelocity);
    cur += vel * subDt;
  }
  return [cur, vel];
}
function updateChassisDynamics(visualObj, controller, body, config, state, forwardSpeed, dt) {
  if (!visualObj || dt <= 0 || config.wheels.length < 4) return;
  const dynConfig = config.chassisDynamics ?? DEFAULT_CHASSIS_DYNAMICS;
  const maxRoll = dynConfig.maxRollAngle ?? DEFAULT_CHASSIS_DYNAMICS.maxRollAngle;
  const rollStiffness = Math.max(0.2, dynConfig.rollStiffness ?? DEFAULT_CHASSIS_DYNAMICS.rollStiffness);
  const maxPitchDive = dynConfig.maxPitchDive ?? DEFAULT_CHASSIS_DYNAMICS.maxPitchDive;
  const maxPitchSquat = dynConfig.maxPitchSquat ?? DEFAULT_CHASSIS_DYNAMICS.maxPitchSquat;
  const pitchStiffness = Math.max(0.2, dynConfig.pitchStiffness ?? DEFAULT_CHASSIS_DYNAMICS.pitchStiffness);
  const naturalFreq = dynConfig.naturalFrequency ?? DEFAULT_CHASSIS_DYNAMICS.naturalFrequency;
  const dampingRatio = dynConfig.dampingRatio ?? DEFAULT_CHASSIS_DYNAMICS.dampingRatio;
  const heaveMultiplier = dynConfig.heaveMultiplier ?? DEFAULT_CHASSIS_DYNAMICS.heaveMultiplier;
  const l0 = controller.wheelSuspensionLength(0) ?? config.wheels[0].suspensionRestLength;
  const l1 = controller.wheelSuspensionLength(1) ?? config.wheels[1].suspensionRestLength;
  const l2 = controller.wheelSuspensionLength(2) ?? config.wheels[2].suspensionRestLength;
  const l3 = controller.wheelSuspensionLength(3) ?? config.wheels[3].suspensionRestLength;
  const c0 = config.wheels[0].suspensionRestLength - l0;
  const c1 = config.wheels[1].suspensionRestLength - l1;
  const c2 = config.wheels[2].suspensionRestLength - l2;
  const c3 = config.wheels[3].suspensionRestLength - l3;
  const safeC0 = Number.isFinite(c0) ? c0 : 0;
  const safeC1 = Number.isFinite(c1) ? c1 : 0;
  const safeC2 = Number.isFinite(c2) ? c2 : 0;
  const safeC3 = Number.isFinite(c3) ? c3 : 0;
  const compLeft = (safeC0 + safeC2) * 0.5;
  const compRight = (safeC1 + safeC3) * 0.5;
  const compFront = (safeC0 + safeC1) * 0.5;
  const compRear = (safeC2 + safeC3) * 0.5;
  const compAvg = (safeC0 + safeC1 + safeC2 + safeC3) * 0.25;
  const trackWidth = Math.max(
    1.2,
    (Math.abs(config.wheels[1].position[0] - config.wheels[0].position[0]) + Math.abs(config.wheels[3].position[0] - config.wheels[2].position[0])) * 0.5
  );
  const wheelbase = Math.max(
    1.5,
    Math.abs(config.wheels[0].position[2] - config.wheels[2].position[2])
  );
  const suspRoll = -(compLeft - compRight) / trackWidth;
  const suspPitch = (compFront - compRear) / wheelbase;
  const angvel = typeof body.angvel === "function" ? body.angvel() : { x: 0, y: 0, z: 0 };
  const rot = typeof body.rotation === "function" ? body.rotation() : { x: 0, y: 0, z: 0, w: 1 };
  _bodyQuat5.set(rot.x, rot.y, rot.z, rot.w);
  _invQuat3.copy(_bodyQuat5).invert();
  _angvel3.set(angvel.x, angvel.y, angvel.z);
  _localAngvel3.copy(_angvel3).applyQuaternion(_invQuat3);
  const yawRate = Number.isFinite(_localAngvel3.y) ? _localAngvel3.y : 0;
  const safeForwardSpeed = Number.isFinite(forwardSpeed) ? forwardSpeed : 0;
  const latAccel = safeForwardSpeed * yawRate;
  const latG = latAccel / 9.81;
  const rollG = latG * (0.075 / rollStiffness);
  const targetRoll = clamp(suspRoll * 0.45 + rollG * 0.55, -maxRoll, maxRoll);
  const safeDt = Math.max(1e-4, Math.min(dt, 0.05));
  if (!state.isInitialized) {
    state.prevForwardSpeed = safeForwardSpeed;
    state.isInitialized = true;
  }
  const rawLonAccel = (safeForwardSpeed - state.prevForwardSpeed) / safeDt;
  state.prevForwardSpeed = safeForwardSpeed;
  const lonAccel = clamp(rawLonAccel, -16, 12);
  const lonG = lonAccel / 9.81;
  const pitchG = -lonG * (0.048 / pitchStiffness);
  const targetPitch = clamp(
    suspPitch * 0.45 + pitchG * 0.55,
    -maxPitchSquat,
    maxPitchDive
  );
  const avgRestLength = (config.wheels[0].suspensionRestLength + config.wheels[1].suspensionRestLength + config.wheels[2].suspensionRestLength + config.wheels[3].suspensionRestLength) * 0.25;
  const staticSag = avgRestLength * 0.28;
  const dynamicComp = compAvg - staticSag;
  const targetHeave = clamp(-dynamicComp * heaveMultiplier, -0.022, 0.03);
  const [newRoll, newRollVel] = updateDampedSpring(
    state.roll,
    state.rollVelocity,
    targetRoll,
    naturalFreq,
    dampingRatio,
    safeDt
  );
  const [newPitch, newPitchVel] = updateDampedSpring(
    state.pitch,
    state.pitchVelocity,
    targetPitch,
    naturalFreq * 1.15,
    // Pitch typically has slightly higher resonant frequency
    dampingRatio + 0.05,
    safeDt
  );
  const [newHeave, newHeaveVel] = updateDampedSpring(
    state.heave,
    state.heaveVelocity,
    targetHeave,
    naturalFreq * 1.3,
    dampingRatio + 0.1,
    safeDt
  );
  state.roll = Number.isFinite(newRoll) ? newRoll : 0;
  state.rollVelocity = Number.isFinite(newRollVel) ? newRollVel : 0;
  state.pitch = Number.isFinite(newPitch) ? newPitch : 0;
  state.pitchVelocity = Number.isFinite(newPitchVel) ? newPitchVel : 0;
  state.heave = Number.isFinite(newHeave) ? newHeave : 0;
  state.heaveVelocity = Number.isFinite(newHeaveVel) ? newHeaveVel : 0;
  visualObj.position.y = state.heave;
  visualObj.rotation.x = state.pitch;
  visualObj.rotation.z = state.roll;
}

// src/utils/physics/visuals.ts
function syncWheelVisuals(controller, wheelRefs, config, forwardSpeed, dt, rpm = 1e3, currentGear = 1, input) {
  const wheels = wheelRefs.current;
  if (!wheels) return;
  for (let i = 0; i < config.wheels.length; i++) {
    const wheelObj = wheels[i];
    if (!wheelObj) continue;
    const connection = controller.wheelChassisConnectionPointCs(i);
    const suspension = controller.wheelSuspensionLength(i);
    const steer = controller.wheelSteering(i);
    const wheelConfig = config.wheels[i];
    const connX = connection?.x;
    const connY = connection?.y;
    const connZ = connection?.z;
    const safeConnX = typeof connX === "number" && Number.isFinite(connX) ? connX : wheelConfig.position[0];
    const safeConnY = typeof connY === "number" && Number.isFinite(connY) ? connY : wheelConfig.position[1];
    const safeConnZ = typeof connZ === "number" && Number.isFinite(connZ) ? connZ : wheelConfig.position[2];
    const rawSusp = typeof suspension === "number" && Number.isFinite(suspension) ? suspension : wheelConfig.suspensionRestLength;
    const minLength = wheelConfig.minSuspensionLength ?? Math.max(0.18, wheelConfig.suspensionRestLength - wheelConfig.suspensionTravel);
    const safeSuspension = Math.max(minLength, Math.min(wheelConfig.suspensionRestLength + 0.05, rawSusp));
    wheelObj.position.set(
      safeConnX,
      safeConnY - safeSuspension,
      safeConnZ
    );
    if (typeof steer === "number" && Number.isFinite(steer)) {
      wheelObj.rotation.y = steer;
    }
    const isContact = controller.wheelIsInContact ? controller.wheelIsInContact(i) : true;
    wheelObj.userData.isGrounded = Boolean(isContact);
    let effectiveSpeed = forwardSpeed;
    const isLockedByHandbrake = Boolean(input?.handbrake && !wheelConfig.steerable);
    if (isLockedByHandbrake) {
      effectiveSpeed = 0;
    } else if (!isContact && wheelConfig.powered) {
      const sign = currentGear === -1 ? -1 : 1;
      const maxGearSpeed = currentGear === -1 ? 40 : SHIFT_UP_SPEEDS[currentGear] ?? 240;
      const effectiveMaxSpeed = maxGearSpeed === 999 ? 240 : maxGearSpeed;
      const rpmFraction = Math.max(0, (rpm - 1e3) / 7e3);
      const freeWheelSpeedMps = sign * (rpmFraction * effectiveMaxSpeed) / 3.6;
      effectiveSpeed = Math.abs(freeWheelSpeedMps) > Math.abs(forwardSpeed) ? freeWheelSpeedMps : forwardSpeed;
    } else if (input?.handbrake && input?.throttle && input.throttle > 0.1 && wheelConfig.steerable && wheelConfig.powered) {
      const rpmFraction = Math.max(0, (rpm - 1e3) / 7e3);
      const frontBurnoutSpeed = rpmFraction * 80 / 3.6;
      if (frontBurnoutSpeed > Math.abs(forwardSpeed)) {
        effectiveSpeed = frontBurnoutSpeed;
      }
    }
    const safeRadius = typeof wheelConfig.radius === "number" && wheelConfig.radius > 0 ? wheelConfig.radius : 0.35;
    const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 1 / 60;
    const safeSpeed = Number.isFinite(effectiveSpeed) ? effectiveSpeed : 0;
    const spinSpeed = safeSpeed / safeRadius * safeDt;
    if (Number.isFinite(spinSpeed)) {
      wheelObj.children[0]?.rotateX(spinSpeed);
    }
  }
}

// src/utils/physics/tuningHelpers.ts
function calculateCornerMasses(chassisMass, weightDistribution) {
  const frontBias = weightDistribution?.frontBias ?? 0.52;
  const frontCornerMass = chassisMass * frontBias * 0.5;
  const rearCornerMass = chassisMass * (1 - frontBias) * 0.5;
  return {
    frontCornerMass,
    rearCornerMass,
    totalMass: chassisMass,
    frontBias
  };
}
var RAPIER_REF_CORNER_MASS = 37.5;
function calculateCriticalDamping(stiffness, cornerMass) {
  if (stiffness <= 0 || cornerMass <= 0) return 0;
  const massRatio = cornerMass / RAPIER_REF_CORNER_MASS;
  return Number((2 * Math.sqrt(stiffness * massRatio)).toFixed(2));
}
function calculateDamping(stiffness, cornerMass, dampingRatio = 0.75) {
  const crit = calculateCriticalDamping(stiffness, cornerMass);
  return Number(parseFloat((crit * dampingRatio).toFixed(2)));
}
function calculateNaturalFrequencyHz(stiffness, cornerMass) {
  if (stiffness <= 0 || cornerMass <= 0) return 0;
  const omega = Math.sqrt(stiffness * 100 / cornerMass);
  return Number(parseFloat((omega / (2 * Math.PI)).toFixed(2)));
}
function calculateDampingRatio(stiffness, damping, cornerMass) {
  const crit = calculateCriticalDamping(stiffness, cornerMass);
  if (crit <= 0) return 0;
  return Number(parseFloat((damping / crit).toFixed(3)));
}

// src/utils/physics/vehicleDiagnostics.ts
function diagnoseVehicleHandling(config, customBalance) {
  const findings = [];
  const balance = customBalance ?? resolveVehicleBalance(config);
  const mass = config.chassisMass;
  const cornerMasses = calculateCornerMasses(mass, config.weightDistribution);
  const wheels = config.wheels;
  const [fl, , rl] = wheels;
  const frontFreqHz = calculateNaturalFrequencyHz(fl.suspensionStiffness, cornerMasses.frontCornerMass);
  const rearFreqHz = calculateNaturalFrequencyHz(rl.suspensionStiffness, cornerMasses.rearCornerMass);
  if (frontFreqHz < 1.05) {
    findings.push({
      code: "SUSPENSION_FRONT_TOO_SOFT",
      severity: "warning",
      message: `Front suspension frequency is too low (${frontFreqHz} Hz < 1.05 Hz). Chassis will bottom out easily.`,
      parameterPath: "wheels[0..1].suspensionStiffness",
      currentValue: fl.suspensionStiffness,
      suggestedValue: Math.round(fl.suspensionStiffness * 1.3),
      explanation: "Low front bounce frequency leads to severe nose-scraping and sluggish turn-in."
    });
  } else if (frontFreqHz > 3.8) {
    findings.push({
      code: "SUSPENSION_FRONT_TOO_STIFF",
      severity: "warning",
      message: `Front suspension frequency is excessively high (${frontFreqHz} Hz > 3.8 Hz). Car will skate over bumps.`,
      parameterPath: "wheels[0..1].suspensionStiffness",
      currentValue: fl.suspensionStiffness,
      suggestedValue: Math.round(fl.suspensionStiffness * 0.75),
      explanation: "Extremely stiff front springs cause harsh tire chatter and sudden loss of front traction."
    });
  }
  const frontZeta = calculateDampingRatio(fl.suspensionStiffness, fl.suspensionDamping, cornerMasses.frontCornerMass);
  const rearZeta = calculateDampingRatio(rl.suspensionStiffness, rl.suspensionDamping, cornerMasses.rearCornerMass);
  if (frontZeta < 0.4) {
    const idealDamp = calculateDamping(fl.suspensionStiffness, cornerMasses.frontCornerMass, 0.75);
    findings.push({
      code: "SUSPENSION_FRONT_UNDERDAMPED",
      severity: "critical",
      message: `Front suspension is heavily underdamped (zeta = ${frontZeta} < 0.40). Car will bounce like a basketball on landings.`,
      parameterPath: "wheels[0..1].suspensionDamping",
      currentValue: fl.suspensionDamping,
      suggestedValue: idealDamp,
      explanation: "Underdamped suspension leads to persistent pitch oscillations after jumps and braking."
    });
  } else if (frontZeta > 1.4) {
    const idealDamp = calculateDamping(fl.suspensionStiffness, cornerMasses.frontCornerMass, 0.85);
    findings.push({
      code: "SUSPENSION_FRONT_OVERDAMPED",
      severity: "warning",
      message: `Front suspension is overdamped (zeta = ${frontZeta} > 1.40). Ride will feel rigid and pack down over repetitive ruts.`,
      parameterPath: "wheels[0..1].suspensionDamping",
      currentValue: fl.suspensionDamping,
      suggestedValue: idealDamp,
      explanation: "Overdamped dampers do not allow springs to rebound in time, packing down the chassis into the bump stops."
    });
  }
  if (rearZeta < 0.4) {
    const idealDamp = calculateDamping(rl.suspensionStiffness, cornerMasses.rearCornerMass, 0.75);
    findings.push({
      code: "SUSPENSION_REAR_UNDERDAMPED",
      severity: "critical",
      message: `Rear suspension is heavily underdamped (zeta = ${rearZeta} < 0.40). Rear will buck upward over jumps and launch ramps.`,
      parameterPath: "wheels[2..3].suspensionDamping",
      currentValue: rl.suspensionDamping,
      suggestedValue: idealDamp,
      explanation: "Underdamped rear suspension causes kangaroo-hopping and violent launch wheelies."
    });
  }
  const frontArb = config.suspension?.frontAntiRollBarStiffness ?? 0;
  const rearArb = config.suspension?.rearAntiRollBarStiffness ?? 0;
  const arbRatio = rearArb > 0 ? Number((frontArb / rearArb).toFixed(2)) : 1;
  if (frontArb > 0 && rearArb > 0) {
    if (arbRatio < 0.55) {
      findings.push({
        code: "SNAP_OVERSTEER_REAR_ARB_BIAS",
        severity: "warning",
        message: `Rear ARB is excessively stiff relative to front (front/rear ratio: ${arbRatio} < 0.55). High risk of snap oversteer on corner entry.`,
        parameterPath: "suspension.rearAntiRollBarStiffness",
        currentValue: rearArb,
        suggestedValue: Number((frontArb * 1.15).toFixed(1)),
        explanation: "A disproportionately stiff rear anti-roll bar causes the inside rear tire to lift and outside tire to break away abruptly."
      });
    } else if (arbRatio > 2.2) {
      findings.push({
        code: "HEAVY_UNDERSTEER_FRONT_ARB_BIAS",
        severity: "info",
        message: `Front ARB is heavily dominant (front/rear ratio: ${arbRatio} > 2.20). Vehicle may resist turning in at speed.`,
        parameterPath: "suspension.frontAntiRollBarStiffness",
        currentValue: frontArb,
        suggestedValue: Number((rearArb * 1.25).toFixed(1)),
        explanation: "Very stiff front ARB resists chassis roll by overloading front tires, causing plow-understeer."
      });
    }
  }
  const hbForce = config.brakes.handbrakeForce;
  const hbRatio = Number((hbForce / mass).toFixed(3));
  const effectiveLockForce = Math.max(hbForce * balance.handbrake.rearLockupImpulseMultiplier, balance.handbrake.minLockupBrakeForce);
  if (hbForce < 20 || effectiveLockForce < 120) {
    findings.push({
      code: "WEAK_HANDBRAKE_LOCKUP",
      severity: "critical",
      message: `Handbrake force is too weak for chassis mass (${hbForce} N on ${mass} kg). Rear wheels may fail to lock on asphalt.`,
      parameterPath: "brakes.handbrakeForce",
      currentValue: hbForce,
      suggestedValue: Math.max(38, Math.round(mass * 0.28)),
      explanation: "Handbrake must authoritatively overpower tire surface friction to initiate clean rally pivots."
    });
  }
  const topSpeed = config.engine.maxSpeed;
  const steeringCurve = config.handling.steeringCurve;
  const lastCurvePoint = steeringCurve[steeringCurve.length - 1];
  const topSpeedSteerRad = lastCurvePoint ? lastCurvePoint[1] : Math.PI / 18;
  const topSpeedSteerDeg = Number((topSpeedSteerRad * 180 / Math.PI).toFixed(1));
  if (topSpeedSteerDeg > 18 && topSpeed > 180) {
    findings.push({
      code: "TWITCHY_HIGH_SPEED_STEERING",
      severity: "warning",
      message: `Steering lock at top speed is very wide (${topSpeedSteerDeg}\xB0 at ${lastCurvePoint[0]} km/h). Car may twitch or roll at 200+ km/h.`,
      parameterPath: "handling.steeringCurve",
      currentValue: topSpeedSteerDeg,
      suggestedValue: "Math.PI / 18 (~10 deg)",
      explanation: "High-speed cornering requires tighter steering angle saturation to prevent violent rollover G forces."
    });
  }
  const hasCritical = findings.some((f) => f.severity === "critical");
  const hasWarning = findings.some((f) => f.severity === "warning");
  const status = hasCritical ? "critical" : hasWarning ? "warning" : "optimal";
  const summary = status === "optimal" ? "Vehicle handling parameters are harmoniously balanced and physically sound." : status === "warning" ? `Vehicle handling has ${findings.length} advisory finding(s) that could improve feel or prevent edge-case handling flaws.` : `Vehicle handling has critical stability hazard(s) requiring immediate adjustment before simulation.`;
  return {
    status,
    metrics: {
      totalMass: mass,
      frontCornerMass: cornerMasses.frontCornerMass,
      rearCornerMass: cornerMasses.rearCornerMass,
      frontBounceFrequencyHz: frontFreqHz,
      rearBounceFrequencyHz: rearFreqHz,
      frontDampingRatio: frontZeta,
      rearDampingRatio: rearZeta,
      handbrakeToMassRatio: hbRatio,
      arbFrontToRearRatio: arbRatio,
      topSpeedKmh: topSpeed,
      topSpeedSteerAngleDeg: topSpeedSteerDeg
    },
    findings,
    summary
  };
}

// src/config/vehicles/bantamTurbo.ts
var BANTAM_TURBO_VEHICLE_CONFIG = {
  chassisMass: 135,
  chassisSize: [1.9, 0.6, 3.8],
  weightDistribution: {
    frontBias: 0.49,
    // Mid-engine balanced weight concentration
    engineOffsetZ: 0.15,
    engineOffsetY: -0.16,
    centerOfMassZ: 0.04,
    centerOfMassY: -0.36
  },
  engine: {
    maxForce: 405,
    maxSpeed: 210,
    turboBoostMultiplier: 1.15,
    boostThresholdRpm: 4e3,
    turboSpoolRate: 3.4
  },
  drivetrain: {
    frontBias: 0.46
    // 46/54 rear-biased AWD for snappy Scandinavian flicks without violent wheelies
  },
  brakes: {
    maxForce: 18,
    handbrakeForce: 40,
    frontBias: 0.65
  },
  suspension: {
    frontAntiRollBarStiffness: 17,
    rearAntiRollBarStiffness: 22,
    antiSquatStiffness: 42
  },
  handling: {
    steeringCurve: [
      [0, Math.PI / 4.8],
      // ~37.5° at 0 km/h (ultra-nimble pocket rocket)
      [30, Math.PI / 7.5],
      // ~24.0° at 30 km/h
      [60, Math.PI / 12],
      // ~15.0° at 60 km/h
      [90, Math.PI / 17.5],
      // ~10.3° at 90 km/h
      [140, Math.PI / 26],
      // ~6.9° at 140 km/h
      [240, Math.PI / 38]
      // ~4.7° at 240 km/h
    ],
    steeringSpeed: 9,
    // Lightning quick steering response
    assists: {
      yawDamping: 0.1,
      driftGripMultiplier: 0.68
    }
  },
  aerodynamics: {
    downforceFactor: 18,
    dragCoefficient: 0.46,
    frontalArea: 1.85,
    dragMultiplier: 1
  },
  wheels: [
    {
      // Front-left
      position: [-0.96, -0.2, 1.32],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 29,
      suspensionDamping: 6.8,
      maxSuspensionForce: 14e3,
      steerable: true,
      powered: true
    },
    {
      // Front-right
      position: [0.96, -0.2, 1.32],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 29,
      suspensionDamping: 6.8,
      maxSuspensionForce: 14e3,
      steerable: true,
      powered: true
    },
    {
      // Rear-left (widebody rear axle aligned with flared arches)
      position: [-1.02, -0.2, -1.52],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 30,
      suspensionDamping: 6.8,
      maxSuspensionForce: 14e3,
      steerable: false,
      powered: true
    },
    {
      // Rear-right (widebody rear axle aligned with flared arches)
      position: [1.02, -0.2, -1.52],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 30,
      suspensionDamping: 6.8,
      maxSuspensionForce: 14e3,
      steerable: false,
      powered: true
    }
  ]
};

// src/config/vehicles/zephyrWR4.ts
var ZEPHYR_WR4_VEHICLE_CONFIG = {
  chassisMass: 148,
  chassisSize: [1.9, 0.6, 4],
  weightDistribution: {
    frontBias: 0.53,
    // 53% front engine mass creates natural rally balance without excessive nose heaviness
    engineOffsetZ: 0.85,
    engineOffsetY: -0.18,
    centerOfMassZ: 0.08,
    // +0.08m forward offset (~53/47 weight distribution)
    centerOfMassY: -0.36
  },
  engine: {
    maxForce: 425,
    maxSpeed: 225,
    turboBoostMultiplier: 1.1,
    boostThresholdRpm: 3800,
    turboSpoolRate: 3.2
  },
  drivetrain: {
    frontBias: 0.48
    // 48/52 Rear-biased AWD for nimble throttle steering
  },
  brakes: {
    maxForce: 18,
    handbrakeForce: 40,
    frontBias: 0.65
    // Balanced front-biased brake distribution preventing rear lockup
  },
  suspension: {
    frontAntiRollBarStiffness: 18,
    rearAntiRollBarStiffness: 20,
    // Stiffer rear ARB eliminates understeer
    antiSquatStiffness: 44
  },
  handling: {
    steeringCurve: [
      [0, Math.PI / 5],
      // ~36.0° at 0 km/h (agile rally hairpin rotation)
      [30, Math.PI / 7.8],
      // ~23.1° at 30 km/h
      [60, Math.PI / 12.5],
      // ~14.4° at 60 km/h
      [90, Math.PI / 18],
      // ~10.0° at 90 km/h
      [140, Math.PI / 27],
      // ~6.7° at 140 km/h
      [240, Math.PI / 40]
      // ~4.5° at 240 km/h
    ],
    steeringSpeed: 8.8,
    assists: {
      yawDamping: 0.14,
      driftGripMultiplier: 0.68
    }
  },
  aerodynamics: {
    downforceFactor: 21,
    dragCoefficient: 0.48,
    frontalArea: 2,
    dragMultiplier: 1
  },
  chassisDynamics: {
    maxRollAngle: 0.088,
    // ~5.0 degrees (classic balanced rally body roll)
    rollStiffness: 1,
    maxPitchDive: 0.055,
    // ~3.1 degrees
    maxPitchSquat: 0.045,
    // ~2.6 degrees
    pitchStiffness: 1,
    naturalFrequency: 10.5,
    dampingRatio: 0.9,
    heaveMultiplier: 0.32
  },
  wheels: [
    {
      // Front-left
      position: [-0.88, -0.2, 1.38],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 30,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Front-right
      position: [0.88, -0.2, 1.38],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 30,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Rear-left
      position: [-0.89, -0.2, -1.23],
      radius: 0.32,
      suspensionRestLength: 0.31,
      suspensionTravel: 0.25,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    },
    {
      // Rear-right
      position: [0.89, -0.2, -1.23],
      radius: 0.32,
      suspensionRestLength: 0.31,
      suspensionTravel: 0.25,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 6.8,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    }
  ]
};

// src/config/vehicles/kodiakRaid.ts
var KODIAK_RAID_VEHICLE_CONFIG = {
  chassisMass: 175,
  chassisSize: [2, 0.65, 4.1],
  weightDistribution: {
    frontBias: 0.52,
    engineOffsetZ: 0.85,
    engineOffsetY: -0.15,
    centerOfMassZ: 0.05,
    centerOfMassY: -0.34
  },
  engine: {
    maxForce: 465,
    // Robust low-end crawler and hillclimbing torque
    maxSpeed: 185,
    turboBoostMultiplier: 1.05,
    boostThresholdRpm: 3200,
    turboSpoolRate: 2.5
  },
  drivetrain: {
    frontBias: 0.5
    // Permanent locked 50/50 AWD
  },
  brakes: {
    maxForce: 22,
    handbrakeForce: 42,
    frontBias: 0.65
  },
  suspension: {
    frontAntiRollBarStiffness: 16,
    // Softer ARB allows independent wheel articulation on boulders/ruts
    rearAntiRollBarStiffness: 17,
    antiSquatStiffness: 42
  },
  handling: {
    steeringCurve: [
      [0, Math.PI / 5.2],
      // ~34.6° at 0 km/h (heavy raid 4x4 steering)
      [30, Math.PI / 8],
      // ~22.5° at 30 km/h
      [60, Math.PI / 13],
      // ~13.8° at 60 km/h
      [90, Math.PI / 19],
      // ~9.5° at 90 km/h
      [140, Math.PI / 28.5],
      // ~6.3° at 140 km/h
      [240, Math.PI / 42]
      // ~4.3° at 240 km/h
    ],
    steeringSpeed: 8.2,
    assists: {
      yawDamping: 0.16,
      driftGripMultiplier: 0.68
    }
  },
  aerodynamics: {
    downforceFactor: 16,
    dragCoefficient: 0.65,
    // Tall, boxy, high ground clearance
    frontalArea: 2.6,
    dragMultiplier: 1.2
  },
  chassisDynamics: {
    maxRollAngle: 0.115,
    // ~6.6 degrees (dramatic off-road trophy raid body lean)
    rollStiffness: 0.82,
    maxPitchDive: 0.075,
    // ~4.3 degrees (deep nose dive on steep descents and braking)
    maxPitchSquat: 0.065,
    // ~3.7 degrees
    pitchStiffness: 0.85,
    naturalFrequency: 9.5,
    // rad/s (slower, softer trophy truck oscillation)
    dampingRatio: 0.88,
    heaveMultiplier: 0.38
  },
  wheels: [
    {
      // Front-left
      position: [-0.94, -0.15, 1.27],
      radius: 0.34,
      suspensionRestLength: 0.38,
      suspensionTravel: 0.32,
      minSuspensionLength: 0.22,
      suspensionStiffness: 26,
      suspensionDamping: 7.8,
      maxSuspensionForce: 16e3,
      steerable: true,
      powered: true
    },
    {
      // Front-right
      position: [0.94, -0.15, 1.27],
      radius: 0.34,
      suspensionRestLength: 0.38,
      suspensionTravel: 0.32,
      minSuspensionLength: 0.22,
      suspensionStiffness: 26,
      suspensionDamping: 7.8,
      maxSuspensionForce: 16e3,
      steerable: true,
      powered: true
    },
    {
      // Rear-left
      position: [-0.95, -0.15, -1.39],
      radius: 0.34,
      suspensionRestLength: 0.38,
      suspensionTravel: 0.32,
      minSuspensionLength: 0.22,
      suspensionStiffness: 27,
      suspensionDamping: 7.8,
      maxSuspensionForce: 16e3,
      steerable: false,
      powered: true
    },
    {
      // Rear-right
      position: [0.95, -0.15, -1.39],
      radius: 0.34,
      suspensionRestLength: 0.38,
      suspensionTravel: 0.32,
      minSuspensionLength: 0.22,
      suspensionStiffness: 27,
      suspensionDamping: 7.8,
      maxSuspensionForce: 16e3,
      steerable: false,
      powered: true
    }
  ]
};

// src/config/vehicles/vortexB.ts
var VORTEX_B_VEHICLE_CONFIG = {
  chassisMass: 138,
  chassisSize: [1.84, 0.58, 4.1],
  weightDistribution: {
    frontBias: 0.49,
    // Balanced mid-engine Group B chassis balance
    engineOffsetZ: 0.05,
    engineOffsetY: -0.16,
    centerOfMassZ: 0.03,
    centerOfMassY: -0.36
  },
  engine: {
    maxForce: 430,
    maxSpeed: 235,
    turboBoostMultiplier: 1.25,
    boostThresholdRpm: 3900,
    turboSpoolRate: 3.6
  },
  drivetrain: {
    frontBias: 0.47
    // 47/53 Rear-biased AWD for nimble throttle steering
  },
  brakes: {
    maxForce: 20,
    handbrakeForce: 42,
    frontBias: 0.65
  },
  suspension: {
    frontAntiRollBarStiffness: 19.5,
    rearAntiRollBarStiffness: 22.5,
    antiSquatStiffness: 45
  },
  handling: {
    steeringCurve: [
      [0, Math.PI / 4.9],
      // ~36.7° at 0 km/h (Group B rally lock)
      [30, Math.PI / 7.5],
      // ~24.0° at 30 km/h
      [60, Math.PI / 12],
      // ~15.0° at 60 km/h
      [90, Math.PI / 17.5],
      // ~10.3° at 90 km/h
      [140, Math.PI / 26.5],
      // ~6.8° at 140 km/h
      [240, Math.PI / 39]
      // ~4.6° at 240 km/h
    ],
    steeringSpeed: 9.2,
    assists: {
      yawDamping: 0.12,
      driftGripMultiplier: 0.68
    }
  },
  aerodynamics: {
    downforceFactor: 26,
    // Large rally rear wing & hood vents
    dragCoefficient: 0.52,
    frontalArea: 2.05,
    dragMultiplier: 1.05
  },
  wheels: [
    {
      // Front-left
      position: [-0.88, -0.2, 1.13],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Front-right
      position: [0.88, -0.2, 1.13],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Rear-left
      position: [-0.9, -0.2, -1.05],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 32,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    },
    {
      // Rear-right
      position: [0.9, -0.2, -1.05],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 32,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    }
  ]
};

// src/config/vehicles/phantomB.ts
var PHANTOM_B_VEHICLE_CONFIG = {
  chassisMass: 140,
  chassisSize: [1.9, 0.6, 4],
  weightDistribution: {
    frontBias: 0.5,
    // Mid-engine 50/50 balance
    engineOffsetZ: 0.2,
    engineOffsetY: -0.16,
    centerOfMassZ: 0.04,
    centerOfMassY: -0.36
  },
  engine: {
    maxForce: 440,
    maxSpeed: 232,
    turboBoostMultiplier: 1.22,
    boostThresholdRpm: 3850,
    turboSpoolRate: 3.5
  },
  drivetrain: {
    frontBias: 0.48
    // 48/52 Rear-biased AWD
  },
  brakes: {
    maxForce: 19,
    handbrakeForce: 42,
    frontBias: 0.65
  },
  suspension: {
    frontAntiRollBarStiffness: 19,
    rearAntiRollBarStiffness: 22,
    antiSquatStiffness: 44
  },
  handling: {
    steeringCurve: [
      [0, Math.PI / 5],
      // ~36.0° at 0 km/h (mid-engine agile turn-in)
      [30, Math.PI / 7.6],
      // ~23.7° at 30 km/h
      [60, Math.PI / 12.2],
      // ~14.8° at 60 km/h
      [90, Math.PI / 18],
      // ~10.0° at 90 km/h
      [140, Math.PI / 27],
      // ~6.7° at 140 km/h
      [240, Math.PI / 40]
      // ~4.5° at 240 km/h
    ],
    steeringSpeed: 9,
    assists: {
      yawDamping: 0.13,
      driftGripMultiplier: 0.68
    }
  },
  aerodynamics: {
    downforceFactor: 24,
    dragCoefficient: 0.5,
    frontalArea: 2,
    dragMultiplier: 1
  },
  wheels: [
    {
      // Front-left
      position: [-0.89, -0.2, 1.36],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Front-right
      position: [0.89, -0.2, 1.36],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 31,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: true,
      powered: true
    },
    {
      // Rear-left
      position: [-0.89, -0.2, -1.38],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 32,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    },
    {
      // Rear-right
      position: [0.89, -0.2, -1.38],
      radius: 0.32,
      suspensionRestLength: 0.32,
      suspensionTravel: 0.26,
      minSuspensionLength: 0.18,
      suspensionStiffness: 32,
      suspensionDamping: 7,
      maxSuspensionForce: 15e3,
      steerable: false,
      powered: true
    }
  ]
};
export {
  BANTAM_TURBO_VEHICLE_CONFIG,
  DEFAULT_VEHICLE_CONFIG,
  GEAR_MAX_SPEEDS,
  KODIAK_RAID_VEHICLE_CONFIG,
  MS_TO_KMH,
  PHANTOM_B_VEHICLE_CONFIG,
  SURFACE_REGISTRY,
  TIRE_REGISTRY,
  VORTEX_B_VEHICLE_CONFIG,
  ZEPHYR_WR4_VEHICLE_CONFIG,
  applyAerodynamics,
  applyAntiRollBars,
  applyAssists,
  applyAwdDriftPropulsion,
  applyCollisionAngularGovernor,
  applyDrivetrain,
  applyProgressiveSuspensionDynamics,
  applyTireFrictionAndBrakes,
  calculateGroundContact,
  calculateRPM,
  calculateRollingResistanceImpulse,
  createChassisDynamicsState,
  diagnoseVehicleHandling,
  getSurfaceDefinition,
  handleManualGearShift,
  resetChassisDynamics,
  resetSuspensionBumpStops,
  resolveVehicleBalance,
  syncWheelVisuals,
  updateChassisDynamics,
  updateGearbox,
  updateRolloverDetection
};
