import pytest
from unittest.mock import patch, MagicMock
import io
import sys

from claude_chat import chat, REGION

def test_claude_chat_403_forbidden(capsys):
    # Mock input to first provide a message, then we shouldn't need a second one because it breaks
    with patch('builtins.input', side_effect=['Hello']):
        # Mock requests.post
        mock_response = MagicMock()
        mock_response.status_code = 403

        with patch('requests.post', return_value=mock_response) as mock_post:
            chat()

            mock_post.assert_called_once()

            captured = capsys.readouterr()
            assert "Error: Access Denied" in captured.out
            assert f"AWS Console ({REGION})" in captured.out

def test_claude_chat_429_rate_limit(capsys):
    with patch('builtins.input', side_effect=['Hello']):
        mock_response = MagicMock()
        mock_response.status_code = 429

        with patch('requests.post', return_value=mock_response) as mock_post:
            chat()

            mock_post.assert_called_once()

            captured = capsys.readouterr()
            assert "Error: Rate Limit/Quota exceeded." in captured.out

def test_claude_chat_200_success(capsys):
    # Mock input to first provide a message, then 'exit'
    with patch('builtins.input', side_effect=['Hello', 'exit']):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            'output': {
                'message': {
                    'content': [{'text': 'Hi there!'}]
                }
            }
        }

        with patch('requests.post', return_value=mock_response) as mock_post:
            chat()

            mock_post.assert_called_once()

            captured = capsys.readouterr()
            assert "Claude: Hi there!" in captured.out
            assert "Goodbye!" in captured.out
