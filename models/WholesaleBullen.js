const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WholesaleBullen = sequelize.define('WholesaleBullen', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  transactionType: {
    type: DataTypes.ENUM('sale', 'purchase', 'badal'),
    allowNull: false,
    defaultValue: 'sale',
    comment: 'Type 1: sale, Type 2: purchase, Type 3: badal'
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  saleType: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'gut | kach | kach_to_kach'
  },
  formNo: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'For kach / gut badal / kach_to_kach'
  },
  bullenName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  weight: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Weight in grams (All types)'
  },
  totalWeight: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Auto calculated: weight + badal (Gut Badal)'
  },
  touch: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Touch percentage'
  },
  fine: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Auto calculated: (weight * touch) / 100 or fine silver'
  },
  bhav: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Rate per gram (Type 1 & 2)'
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Gut: weight * bhav, Kach: fine * bhav'
  },
  // Type 3 specific fields
  badal: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Badal in grams or amount (Type 3 only)'
  },
  badalUnit: {
    type: DataTypes.STRING(10),
    allowNull: true,
    defaultValue: 'g',
    comment: 'Unit for badal: g (grams) or rs (₹)'
  },
  rawSilver: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Raw silver in grams (Type 3 Gut Badal only)'
  },
  totalSilver: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Total Silver = Raw Silver * Touch / 100 (Type 3 Gut Badal only)'
  },
  gutReturn: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Gut Return in grams (Type 3 Kachi Badal only)'
  },
  // Kachi to Kachi - Taken fields
  takenFormNo: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Taken From No (Kachi to Kachi Badal)'
  },
  takenSilverWeight: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Taken Silver Weight in grams (Kachi to Kachi Badal)'
  },
  takenTouch: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Taken Touch percentage (Kachi to Kachi Badal)'
  },
  takenTotal: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: true,
    comment: 'Taken Total Fine Silver in grams (Kachi to Kachi Badal)'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Description for all types'
  }
}, {
  tableName: 'wholesale_bullen',
  timestamps: true
});

module.exports = WholesaleBullen;
