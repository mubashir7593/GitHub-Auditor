
from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


def get_fernet() -> Fernet:
    """Create a Fernet encryption instance using the secret key."""

    key = (
        settings.github_token_encryption_key
        .get_secret_value()
        .encode()
    )

    return Fernet(key)


def encrypt_github_token(token: str) -> str:
    """Encrypt a GitHub access token before database storage."""

    encrypted_token = get_fernet().encrypt(
        token.encode()
    )

    return encrypted_token.decode()


def decrypt_github_token(encrypted_token: str) -> str:
    """Decrypt a stored GitHub access token."""

    try:
        decrypted_token = get_fernet().decrypt(
            encrypted_token.encode()
        )

        return decrypted_token.decode()

    except InvalidToken:
        raise ValueError(
            "Unable to decrypt GitHub token. Check the encryption key."
        )
