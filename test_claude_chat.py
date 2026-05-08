import unittest
from unittest.mock import patch, MagicMock
import sys

# Mock 'requests' module before importing claude_chat, because it's not installed in this environment
sys.modules['requests'] = MagicMock()

import claude_chat

class TestClaudeChat(unittest.TestCase):

    @patch('claude_chat.print')
    @patch('claude_chat.requests.post')
    @patch('builtins.input')
    def test_happy_path(self, mock_input, mock_post, mock_print):
        # Simulate user typing a message then 'exit'
        mock_input.side_effect = ['Hello Claude', 'exit']

        # Setup mock response for requests.post
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            'output': {
                'message': {
                    'content': [{'text': 'Hello human!'}]
                }
            }
        }
        mock_post.return_value = mock_response

        # Run the chat function
        claude_chat.chat()

        # Verify requests.post was called
        self.assertTrue(mock_post.called)

        # Verify the print statements we expect
        mock_print.assert_any_call('\nClaude: Hello human!\n')
        mock_print.assert_any_call('Goodbye!')

    @patch('claude_chat.print')
    @patch('claude_chat.requests.post')
    @patch('builtins.input')
    def test_empty_input_then_exit(self, mock_input, mock_post, mock_print):
        # Simulate empty input, space input, then exit
        mock_input.side_effect = ['', '   ', 'exit']

        # Run the chat function
        claude_chat.chat()

        # requests.post should not be called
        mock_post.assert_not_called()
        mock_print.assert_any_call('Goodbye!')

    @patch('claude_chat.print')
    @patch('claude_chat.requests.post')
    @patch('builtins.input')
    def test_access_denied_403(self, mock_input, mock_post, mock_print):
        # Simulate user input
        mock_input.side_effect = ['Hello Claude']

        # Setup mock response for 403
        mock_response = MagicMock()
        mock_response.status_code = 403
        mock_post.return_value = mock_response

        # Run the chat function
        claude_chat.chat()

        # Verify the access denied message was printed
        expected_msg = f"\nError: Access Denied. Please ensure 'Model Access' is enabled for Claude 4.5 Sonnet in your AWS Console ({claude_chat.REGION})."
        mock_print.assert_any_call(expected_msg)

    @patch('claude_chat.print')
    @patch('claude_chat.requests.post')
    @patch('builtins.input')
    def test_rate_limit_429(self, mock_input, mock_post, mock_print):
        # Simulate user input
        mock_input.side_effect = ['Hello Claude']

        # Setup mock response for 429
        mock_response = MagicMock()
        mock_response.status_code = 429
        mock_post.return_value = mock_response

        # Run the chat function
        claude_chat.chat()

        # Verify the rate limit message was printed
        mock_print.assert_any_call("\nError: Rate Limit/Quota exceeded. Please wait for AWS to approve your quota increase request.")

    @patch('claude_chat.print')
    @patch('builtins.input')
    def test_keyboard_interrupt(self, mock_input, mock_print):
        # Simulate KeyboardInterrupt on input
        mock_input.side_effect = KeyboardInterrupt()

        # Run the chat function
        claude_chat.chat()

        # Verify exit message
        mock_print.assert_any_call("\nGoodbye!")

    @patch('claude_chat.print')
    @patch('claude_chat.requests.post')
    @patch('builtins.input')
    def test_general_exception(self, mock_input, mock_post, mock_print):
        # Simulate user input and then exit to break the loop after exception
        mock_input.side_effect = ['Fail', 'exit']

        # Simulate exception during post
        mock_post.side_effect = Exception("Network failure")

        # Run the chat function
        claude_chat.chat()

        # Verify error message was printed
        mock_print.assert_any_call("\nError: Network failure")

    @patch('claude_chat.print')
    @patch('claude_chat.requests.post')
    @patch('builtins.input')
    def test_request_exception_with_response(self, mock_input, mock_post, mock_print):
        # Simulate user input and then exit
        mock_input.side_effect = ['Fail', 'exit']

        # Simulate exception with response attribute during post
        class RequestException(Exception):
            pass

        err = RequestException("HTTP Error")
        err_response = MagicMock()
        err_response.text = "Detailed HTTP error message"
        err.response = err_response

        mock_post.side_effect = err

        # Run the chat function
        claude_chat.chat()

        # Verify error messages were printed
        mock_print.assert_any_call("\nError: HTTP Error")
        mock_print.assert_any_call("Details: Detailed HTTP error message")

if __name__ == '__main__':
    unittest.main()
