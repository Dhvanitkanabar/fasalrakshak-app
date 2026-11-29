import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES } from '../../constants/theme';

export const Input = ({
  label,
  required = false,
  value,
  onChangeText,
  placeholder,
  error,
  isPassword = false,
  keyboardType = 'default',
  maxLength,
  autoCapitalize = 'none',
  leftIcon,
  helperText,
  style,
  inputStyle,
  textContentType,
  autoComplete,
  inputMode,
  ...rest
}) => {
  const inputRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  const [hidePassword, setHidePassword] = useState(isPassword);

  const isNumericType = keyboardType === 'numeric' || keyboardType === 'number-pad';
  const effectiveKeyboardType = isNumericType ? 'number-pad' : keyboardType;
  const effectiveInputMode = inputMode || (isNumericType ? 'numeric' : undefined);

  const effectiveTextContentType =
    textContentType || (isPassword ? (isNumericType ? 'oneTimeCode' : 'password') : 'none');
  const effectiveAutoComplete = autoComplete || (isPassword ? 'off' : undefined);

  return (
    <View style={[styles.container, style]}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {required && <Text style={styles.requiredMark}> *</Text>}
        </View>
      )}

      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
        onTouchEnd={() => {
          if (!isFocused) {
            inputRef.current?.focus();
          }
        }}
      >
        {leftIcon && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => inputRef.current?.focus()}
            style={styles.leftIconContainer}
          >
            {leftIcon}
          </TouchableOpacity>
        )}

        <TextInput
          ref={inputRef}
          style={[styles.input, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.secondaryText}
          secureTextEntry={isPassword ? hidePassword : false}
          keyboardType={effectiveKeyboardType}
          inputMode={effectiveInputMode}
          textContentType={effectiveTextContentType}
          autoComplete={effectiveAutoComplete}
          autoCorrect={false}
          spellCheck={false}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...rest}
        />

        {isPassword && (
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setHidePassword((prev) => !prev)}
            activeOpacity={0.6}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel={hidePassword ? 'Show PIN' : 'Hide PIN'}
            accessibilityRole="button"
          >
            <Ionicons
              name={hidePassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={hidePassword ? COLORS.secondaryText : COLORS.primary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={14} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  requiredMark: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '700',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFCFA',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    height: 46,
    paddingHorizontal: 12,
  },
  inputFocused: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFFFFF',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  inputError: {
    borderColor: COLORS.error,
    backgroundColor: '#FEF2F2',
  },
  leftIconContainer: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    color: COLORS.primaryText,
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.xs,
    marginLeft: 4,
    fontWeight: '600',
  },
  helperText: {
    color: COLORS.secondaryText,
    fontSize: FONT_SIZES.xs,
    marginTop: 4,
  },
});

export default Input;
