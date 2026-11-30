const { WholesaleBullen } = require('../models');
const { Op } = require('sequelize');
const ExcelJS = require('exceljs');

// Get all unique bullen names
exports.getBullenNames = async (req, res) => {
  try {
    const bullenNames = await WholesaleBullen.findAll({
      attributes: ['bullenName'],
      group: ['bullenName'],
      order: [['bullenName', 'ASC']]
    });

    const names = bullenNames.map(b => b.bullenName);

    res.json({
      success: true,
      data: names
    });
  } catch (error) {
    console.error('Get bullen names error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bullen names',
      error: error.message
    });
  }
};

// Get ledger for specific bullen (all transactions)
exports.getBullenLedger = async (req, res) => {
  try {
    const { bullenName } = req.params;

    const entries = await WholesaleBullen.findAll({
      where: { bullenName },
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: entries
    });
  } catch (error) {
    console.error('Get bullen ledger error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bullen ledger',
      error: error.message
    });
  }
};

// Create bullen entry
exports.createBullen = async (req, res) => {
  try {
    const { 
      date, 
      transactionType, 
      saleType, 
      formNo, 
      bullenName, 
      weight, 
      totalWeight,
      touch, 
      bhav, 
      badal, 
      badalUnit = 'g',
      rawSilver, 
      gutReturn,
      takenFormNo,
      takenSilverWeight,
      takenTouch,
      takenTotal,
      description 
    } = req.body;

    let fine = null;
    let totalAmount = null;
    let totalSilver = null;
    let computedTotalWeight = null;
    let finalTakenTotal = null;

    if (transactionType === 'badal') {
      // Type 3: Badal
      if (saleType === 'gut') {
        // Gut Badal: Total Weight can be manual or computed (Weight + Badal)
        const w = parseFloat(weight) || 0;
        const b = parseFloat(badal) || 0;
        computedTotalWeight = (w > 0 || b > 0) ? Number((w + b).toFixed(3)) : null;

        // Total Silver = Raw Silver * Touch / 100
        if (rawSilver && touch) {
          totalSilver = Math.round((parseFloat(rawSilver) * parseFloat(touch)) / 100);
        }
      } else if (saleType === 'kach') {
        // Kachi Badal: Fine = Weight * Touch / 100
        const w = parseFloat(weight || rawSilver) || 0;
        const t = parseFloat(touch) || 0;
        if (w > 0 && t > 0) {
          fine = Math.round((w * t) / 100);
        }
      } else if (saleType === 'kach_to_kach') {
        // Kachi to Kachi Badal: Fine = Raw Silver * Touch / 100
        const r = parseFloat(rawSilver) || 0;
        const t = parseFloat(touch) || 0;
        const calcFine = r > 0 && t > 0 ? Math.round((r * t) / 100) : null;
        fine = calcFine !== null ? calcFine : (parseFloat(weight) || null);
        totalSilver = fine;

        // Calculate Taken Total = Taken Silver Weight * Taken Touch / 100
        const ts = parseFloat(takenSilverWeight) || 0;
        const tt = parseFloat(takenTouch) || 0;
        const calcTaken = ts > 0 && tt > 0 ? Math.round((ts * tt) / 100) : null;
        finalTakenTotal = (takenTotal !== undefined && takenTotal !== null && takenTotal !== '') ? parseFloat(takenTotal) : calcTaken;
      }
    } else {
      // Type 1 & 2
      if (saleType === 'gut') {
        // Gut Sale/Purchase: Total = Weight × Bhav
        totalAmount = parseFloat(weight) * parseFloat(bhav);
      } else if (saleType === 'kach') {
        // Kach Sale/Purchase: Fine = (Weight × Touch) / 100
        fine = Math.round((parseFloat(weight) * parseFloat(touch)) / 100);
        // Total = Fine × Bhav
        totalAmount = fine * parseFloat(bhav);
      }
    }

    const bullen = await WholesaleBullen.create({
      date,
      transactionType: transactionType || 'sale',
      saleType,
      formNo: (saleType === 'kach' || saleType === 'kach_to_kach' || (transactionType === 'badal' && saleType === 'gut')) ? (formNo || null) : null,
      bullenName,
      weight: parseFloat(weight) || (saleType === 'kach_to_kach' ? (fine || null) : null),
      totalWeight: (totalWeight !== undefined && totalWeight !== null && totalWeight !== '') ? parseFloat(totalWeight) : computedTotalWeight,
      touch: (saleType === 'kach' || saleType === 'kach_to_kach' || transactionType === 'badal') ? (parseFloat(touch) || null) : null,
      fine: fine !== null ? Math.round(fine) : null,
      bhav: transactionType === 'badal' ? null : (parseFloat(bhav) || null),
      totalAmount: totalAmount ? totalAmount.toFixed(2) : null,
      badal: transactionType === 'badal' ? (parseFloat(badal) || null) : null,
      badalUnit: transactionType === 'badal' ? (badalUnit || 'g') : 'g',
      rawSilver: (transactionType === 'badal') ? (parseFloat(rawSilver || weight) || null) : null,
      totalSilver: totalSilver !== null ? Math.round(totalSilver) : null,
      gutReturn: (transactionType === 'badal' && saleType === 'kach') ? (parseFloat(gutReturn) || null) : null,
      takenFormNo: saleType === 'kach_to_kach' ? (takenFormNo || null) : null,
      takenSilverWeight: saleType === 'kach_to_kach' && takenSilverWeight ? parseFloat(takenSilverWeight) : null,
      takenTouch: saleType === 'kach_to_kach' && takenTouch ? parseFloat(takenTouch) : null,
      takenTotal: saleType === 'kach_to_kach' && finalTakenTotal ? parseFloat(finalTakenTotal) : null,
      description: description && String(description).trim() ? String(description).trim() : null
    });

    res.json({
      success: true,
      data: bullen,
      message: 'Bullen entry created successfully'
    });
  } catch (error) {
    console.error('Create bullen error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating bullen entry',
      error: error.message
    });
  }
};

// Get all bullen entries
exports.getAllBullen = async (req, res) => {
  try {
    const { transactionType, saleType, search } = req.query;

    let whereClause = {};

    if (transactionType) {
      whereClause.transactionType = transactionType;
    }

    if (saleType) {
      whereClause.saleType = saleType;
    }

    if (search) {
      whereClause[Op.or] = [
        { bullenName: { [Op.like]: `%${search}%` } },
        { formNo: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const entries = await WholesaleBullen.findAll({
      where: whereClause,
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: entries
    });
  } catch (error) {
    console.error('Get bullen error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bullen entries',
      error: error.message
    });
  }
};

// Delete bullen entry
exports.deleteBullen = async (req, res) => {
  try {
    const { id } = req.params;

    await WholesaleBullen.destroy({ where: { id } });

    res.json({
      success: true,
      message: 'Bullen entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete bullen error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting bullen entry',
      error: error.message
    });
  }
};

// Export to Excel
exports.exportToExcel = async (req, res) => {
  try {
    const { transactionType, saleType } = req.query;

    let whereClause = {};
    if (transactionType) {
      whereClause.transactionType = transactionType;
    }
    if (saleType) {
      whereClause.saleType = saleType;
    }

    const entries = await WholesaleBullen.findAll({
      where: whereClause,
      order: [['date', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Wholesale Bullen');

    // Headers - Dynamic based on type
    if (transactionType === 'badal') {
      if (saleType === 'gut') {
        // Gut Badal columns
        worksheet.columns = [
          { header: 'Date', key: 'date', width: 12 },
          { header: 'Bullen Name', key: 'bullenName', width: 20 },
          { header: 'Weight (g)', key: 'weight', width: 12 },
          { header: 'Badal (g)', key: 'badal', width: 12 },
          { header: 'Total Weight (g)', key: 'totalWeight', width: 15 },
          { header: 'From No', key: 'formNo', width: 15 },
          { header: 'Raw Silver (g)', key: 'rawSilver', width: 15 },
          { header: 'Touch (%)', key: 'touch', width: 10 },
          { header: 'Total Silver (g)', key: 'totalSilver', width: 15 },
          { header: 'Description', key: 'description', width: 30 }
        ];
      } else if (saleType === 'kach_to_kach') {
        // Kachi to Kachi columns
        worksheet.columns = [
          { header: 'Date', key: 'date', width: 12 },
          { header: 'Bullen Name', key: 'bullenName', width: 20 },
          { header: 'From No (Give)', key: 'formNo', width: 15 },
          { header: 'Raw Silver (Give) (g)', key: 'rawSilver', width: 18 },
          { header: 'Touch (Give) (%)', key: 'touch', width: 14 },
          { header: 'Fine Wt (Give) (g)', key: 'weight', width: 18 },
          { header: 'Badal', key: 'badalDisplay', width: 15 },
          { header: 'From No (Taken)', key: 'takenFormNo', width: 15 },
          { header: 'Silver Wt (Taken) (g)', key: 'takenSilverWeight', width: 18 },
          { header: 'Touch (Taken) (%)', key: 'takenTouch', width: 15 },
          { header: 'Total (Taken) (g)', key: 'takenTotal', width: 16 },
          { header: 'Description', key: 'description', width: 30 }
        ];
      } else {
        // Kachi Badal columns
        worksheet.columns = [
          { header: 'Date', key: 'date', width: 12 },
          { header: 'From No', key: 'formNo', width: 15 },
          { header: 'Bullen Name', key: 'bullenName', width: 20 },
          { header: 'Raw Silver (g)', key: 'weight', width: 15 },
          { header: 'Touch (%)', key: 'touch', width: 10 },
          { header: 'Total Fine (g)', key: 'fine', width: 12 },
          { header: 'Badal', key: 'badalDisplay', width: 15 },
          { header: 'Gut Return (g)', key: 'gutReturn', width: 15 },
          { header: 'Description', key: 'description', width: 30 }
        ];
      }
    } else {
      worksheet.columns = [
        { header: 'Date', key: 'date', width: 12 },
        { header: 'Transaction Type', key: 'transactionType', width: 15 },
        { header: 'Type', key: 'saleType', width: 10 },
        { header: 'Form No', key: 'formNo', width: 15 },
        { header: 'Bullen Name', key: 'bullenName', width: 20 },
        { header: 'Weight (g)', key: 'weight', width: 12 },
        { header: 'Touch', key: 'touch', width: 10 },
        { header: 'Fine (g)', key: 'fine', width: 12 },
        { header: 'Bhav', key: 'bhav', width: 12 },
        { header: 'Total Amount', key: 'totalAmount', width: 15 },
        { header: 'Description', key: 'description', width: 30 }
      ];
    }

    // Add data
    entries.forEach(entry => {
      const badalText = entry.badal
        ? `${parseFloat(entry.badal)} ${entry.badalUnit === 'rs' ? '₹' : 'g'}`
        : '-';
      const totWeight = entry.totalWeight
        ? parseFloat(entry.totalWeight).toFixed(3)
        : (entry.weight && entry.badal ? (parseFloat(entry.weight) + parseFloat(entry.badal)).toFixed(3) : '-');

      if (entry.transactionType === 'badal') {
        if (entry.saleType === 'gut') {
          worksheet.addRow({
            date: entry.date,
            bullenName: entry.bullenName,
            weight: entry.weight ? parseFloat(entry.weight).toFixed(3) : '-',
            badal: entry.badal ? parseFloat(entry.badal).toFixed(3) : '-',
            totalWeight: totWeight,
            formNo: entry.formNo || '-',
            rawSilver: entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-',
            touch: entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
            totalSilver: entry.totalSilver ? parseFloat(entry.totalSilver).toFixed(3) : '-',
            description: entry.description || '-'
          });
        } else if (entry.saleType === 'kach_to_kach') {
          worksheet.addRow({
            date: entry.date,
            bullenName: entry.bullenName,
            formNo: entry.formNo || '-',
            rawSilver: entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : (entry.weight ? parseFloat(entry.weight).toFixed(3) : '-'),
            touch: entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
            weight: entry.fine ? parseFloat(entry.fine).toFixed(3) : (entry.weight ? parseFloat(entry.weight).toFixed(3) : '-'),
            badalDisplay: badalText,
            takenFormNo: entry.takenFormNo || '-',
            takenSilverWeight: entry.takenSilverWeight ? parseFloat(entry.takenSilverWeight).toFixed(3) : '-',
            takenTouch: entry.takenTouch ? parseFloat(entry.takenTouch).toFixed(2) : '-',
            takenTotal: entry.takenTotal ? parseFloat(entry.takenTotal).toFixed(3) : '-',
            description: entry.description || '-'
          });
        } else {
          worksheet.addRow({
            date: entry.date,
            formNo: entry.formNo || '-',
            bullenName: entry.bullenName,
            weight: entry.weight ? parseFloat(entry.weight).toFixed(3) : (entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-'),
            touch: entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
            fine: entry.fine ? parseFloat(entry.fine).toFixed(3) : '-',
            badalDisplay: badalText,
            gutReturn: entry.gutReturn ? parseFloat(entry.gutReturn).toFixed(3) : '-',
            description: entry.description || '-'
          });
        }
      } else {
        worksheet.addRow({
          date: entry.date,
          transactionType: entry.transactionType === 'sale' ? 'Sale' : 'Purchase',
          saleType: entry.saleType === 'gut' ? 'Gut' : 'Kach',
          formNo: entry.formNo || '-',
          bullenName: entry.bullenName,
          weight: parseFloat(entry.weight).toFixed(3),
          touch: entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
          fine: entry.fine ? parseFloat(entry.fine).toFixed(3) : '-',
          bhav: parseFloat(entry.bhav).toFixed(2),
          totalAmount: parseFloat(entry.totalAmount).toFixed(2),
          description: entry.description || '-'
        });
      }
    });

    // Style header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=wholesale_bullen_${new Date().toISOString().split('T')[0]}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export bullen error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting bullen entries',
      error: error.message
    });
  }
};
