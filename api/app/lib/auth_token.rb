# Hand-rolled JWT: HS256 signed with the app secret, `sub` = user id.
# Stateless, so a token can't be revoked before `exp`.
module AuthToken
  ALGORITHM = "HS256"
  LIFETIME = 1.hour

  def self.encode(user_id, expires_in: LIFETIME)
    JWT.encode({ sub: user_id, exp: expires_in.from_now.to_i }, secret, ALGORITHM)
  end

  # Returns the user id, or nil for a bad, tampered or expired token.
  def self.decode(token)
    payload, = JWT.decode(token, secret, true, algorithm: ALGORITHM)
    payload["sub"]
  rescue JWT::DecodeError
    nil
  end

  def self.secret
    Rails.application.secret_key_base
  end
  private_class_method :secret
end
