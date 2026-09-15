use napi::{Env, Error, Result, Status};
use napi_derive::napi;

/// Computes `a + b`, wrapping around at the boundary of a 32-bit integer.
#[napi]
pub fn add(a: i32, b: i32) -> i32 {
    a.wrapping_add(b)
}

/// Computes `a - b`, wrapping around at the boundary of a 32-bit integer.
#[napi]
pub fn subtract(a: i32, b: i32) -> i32 {
    a.wrapping_sub(b)
}

/// Computes `a * b`, wrapping around at the boundary of a 32-bit integer.
#[napi]
pub fn multiply(a: i32, b: i32) -> i32 {
    a.wrapping_mul(b)
}

/// Computes `a / b`, rounding toward zero and wrapping around at the boundary of a 32-bit integer.
///
/// Throws a RangeError if `b` is zero.
#[napi]
pub fn divide(env: Env, a: i32, b: i32) -> Result<i32> {
    if b == 0 {
        return Err(range_error(&env, "the divisor must not be zero"));
    }

    Ok(a.wrapping_div(b))
}

/// Computes `a ** b`, wrapping around at the boundary of a 32-bit integer.
///
/// `b` must not be smaller than zero.
#[napi]
pub fn pow(env: Env, a: i32, b: i32) -> Result<i32> {
    let b =
        non_negative(&env, b, "the exponent of an integer number must not be smaller than zero")?;
    Ok(a.wrapping_pow(b))
}

/// Computes `a << b`, wrapping around at the boundary of a 32-bit integer.
///
/// `b` must not be smaller than zero.
#[napi(js_name = "shiftLeft")]
pub fn shift_left(env: Env, a: i32, b: i32) -> Result<i32> {
    let b = non_negative(&env, b, "the bit count for shift must not be smaller than zero")?;
    Ok(a.wrapping_shl(b))
}

/// Computes `a >> b`, wrapping around at the boundary of a 32-bit integer.
///
/// `b` must not be smaller than zero.
#[napi(js_name = "shiftRight")]
pub fn shift_right(env: Env, a: i32, b: i32) -> Result<i32> {
    let b = non_negative(&env, b, "the bit count for shift must not be smaller than zero")?;
    Ok(a.wrapping_shr(b))
}

/// Shifts `a` right with zero fill and returns the result as a signed 32-bit integer.
///
/// `b` must not be smaller than zero.
#[napi(js_name = "shiftRightUnsigned")]
pub fn shift_right_unsigned(env: Env, a: i32, b: i32) -> Result<i32> {
    let b = non_negative(&env, b, "the bit count for shift must not be smaller than zero")?;
    Ok((a as u32).wrapping_shr(b) as i32)
}

/// Rotates the bits of `a` left by `b` places in a 32-bit integer.
///
/// `b` must not be smaller than zero.
#[napi(js_name = "rotateLeft")]
pub fn rotate_left(env: Env, a: i32, b: i32) -> Result<i32> {
    let b = non_negative(&env, b, "the bit count for rotation must not be smaller than zero")?;
    Ok(a.rotate_left(b))
}

/// Rotates the bits of `a` right by `b` places in a 32-bit integer.
///
/// `b` must not be smaller than zero.
#[napi(js_name = "rotateRight")]
pub fn rotate_right(env: Env, a: i32, b: i32) -> Result<i32> {
    let b = non_negative(&env, b, "the bit count for rotation must not be smaller than zero")?;
    Ok(a.rotate_right(b))
}

#[inline]
fn non_negative(env: &Env, value: i32, message: &str) -> Result<u32> {
    if value < 0 {
        return Err(range_error(env, message));
    }

    Ok(value as u32)
}

fn range_error(env: &Env, message: &str) -> Error {
    match env.throw_range_error(message, None) {
        Ok(()) => Error::new(Status::PendingException, message),
        Err(error) => error,
    }
}
