
const prisma = require("../config/db");

// GET /api/properties
const getAllProperties = async (req, res, next) => {
  try {
    const {
      location,
      propertyType,
      listingType,
      minPrice,
      maxPrice,
      sort,
    } = req.query;

    const where = {
      status: "AVAILABLE",
    };

    if (location) {
      where.location = {
        contains: location,
        mode: "insensitive",
      };
    }

    if (propertyType) {
      where.propertyType = propertyType.toUpperCase();
    }

    if (listingType) {
      where.listingType = listingType.toUpperCase();
    }

    if (minPrice || maxPrice) {
      where.price = {};

      if (minPrice) {
        where.price.gte = Number(minPrice);
      }

      if (maxPrice) {
        where.price.lte = Number(maxPrice);
      }
    }

    let orderBy = { createdAt: "desc" };

    if (sort === "low") {
      orderBy = { price: "asc" };
    } else if (sort === "high") {
      orderBy = { price: "desc" };
    }

    const properties = await prisma.property.findMany({
      where,
      orderBy,
    });

    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/properties/:id
const getPropertyById = async (req, res, next) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: req.params.id },
    });

    if (!property || property.status !== "AVAILABLE") {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    res.status(200).json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/properties
const createProperty = async (req, res, next) => {
  try {
    const {
      title,
      description,
      price,
      location,
      address,
      bedrooms,
      bathrooms,
      area,
      propertyType,
      listingType,
      imageUrl,
    } = req.body;

    if (
      !title ||
      !description ||
      price === undefined ||
      !location ||
      area === undefined ||
      !propertyType ||
      !listingType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required property fields",
      });
    }

    const property = await prisma.property.create({
      data: {
        title,
        description,
        price: Number(price),
        location,
        address,
        bedrooms: Number(bedrooms ?? 0),
        bathrooms: Number(bathrooms ?? 0),
        area: Number(area),
        propertyType,
        listingType,
        imageUrl,
      },
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/properties/:id
const updateProperty = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "price",
      "location",
      "address",
      "bedrooms",
      "bathrooms",
      "area",
      "propertyType",
      "listingType",
      "status",
      "imageUrl",
    ];

    const data = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (data.price !== undefined) {
      data.price = Number(data.price);
    }

    const property = await prisma.property.update({
      where: { id: req.params.id },
      data,
    });

    res.status(200).json({
      success: true,
      message: "Property updated successfully",
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/properties/:id
const deleteProperty = async (req, res, next) => {
  try {
    await prisma.property.delete({
      where: { id: req.params.id },
    });

    res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
};
