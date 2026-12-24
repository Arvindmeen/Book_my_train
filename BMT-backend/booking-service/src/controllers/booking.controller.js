const asyncHandler = require('../utils/asyncHandler');
const { BadRequestError } = require('../utils/error');
const bookingService = require('../services/booking.service');

exports.createBooking = asyncHandler(async (req, res) => {
     const userId = req.user.id;
     const {
          scheduleId,
          seatIds = [],
          passengers,
          idempotencyKey,
          fromStationId,
          toStationId,
          fromSeq,
          toSeq,
          tripShield,
          travelClass, // Travel class (e.g. 1A, 2A, 3A, SL, 2S, EC, CC)
     } = req.body;

     if (!scheduleId || !passengers || !Array.isArray(passengers) || passengers.length === 0 || !idempotencyKey) {
          throw new BadRequestError('scheduleId, passengers (non-empty array), and idempotencyKey are required');
     }

     // Pass segment params, tripShield & travelClass to service
     const result = await bookingService.createBooking(
          userId, scheduleId, seatIds, passengers, idempotencyKey,
          fromStationId, toStationId, fromSeq, toSeq, tripShield, travelClass
     );

     res.status(201).json({ success: true, data: result });
});

exports.getBooking = asyncHandler(async (req, res) => {
     const userId = req.user.id;
     const { bookingId } = req.params;

     const result = await bookingService.getBooking(bookingId, userId);

     res.status(200).json({ success: true, data: result });
});

exports.getUserBookings = asyncHandler(async (req, res) => {
     const userId = req.user.id;
     const userRole = req.user.role;
     const { status, page, limit, all, search } = req.query;

     // Only admins may list everyone's bookings, and only when they ask for it.
     // Without the role check any signed-in user could read all bookings with ?all=true.
     const isAdminAll = userRole === 'ADMIN' && (all === 'true' || all === true);

     const result = await bookingService.getUserBookings(userId, {
          status,
          page: page ? parseInt(page, 10) : 1,
          limit: limit ? parseInt(limit, 10) : 50,
          all: isAdminAll,
          search,
     });

     res.status(200).json({ success: true, data: result });
});

exports.verifyPayment = asyncHandler(async (req, res) => {
     const userId = req.user.id;
     const { bookingId } = req.params;
     const { razorpayPaymentId, razorpaySignature } = req.body;

     if (!razorpayPaymentId || !razorpaySignature) {
          throw new BadRequestError('razorpayPaymentId and razorpaySignature are required');
     }

     const result = await bookingService.verifyPayment(bookingId, userId, razorpayPaymentId, razorpaySignature);

     res.status(200).json({ success: true, data: result });
});

exports.cancelBooking = asyncHandler(async (req, res) => {
     const userId = req.user.id;
     const { bookingId } = req.params;

     const result = await bookingService.cancelBooking(bookingId, userId);

     res.status(200).json({
          success: true,
          message: 'Booking cancelled successfully',
          data: result,
     });
});

exports.getPnrStatus = asyncHandler(async (req, res) => {
     const { pnr } = req.params;
     const result = await bookingService.getPnrStatus(pnr);
     res.status(200).json({ success: true, data: result });
});

exports.getScheduleWaitlist = asyncHandler(async (req, res) => {
     const { scheduleId } = req.params;
     const { travelClass } = req.query;
     const result = await bookingService.getScheduleWaitlist(scheduleId, travelClass);
     res.status(200).json({ success: true, data: result });
});


